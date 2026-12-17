import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { prisma } from "@/lib/db/prisma";
import { generateToken, hashToken } from "@/lib/security/tokens";
import { SESSION_COOKIE, SESSION_DAYS } from "./constants";
import { io } from "next/cache";

/**
 * DATABASE SESSIONS
 *
 * Log in  -> make a random token, store its hash in the Session table, put the raw
 *            token in an HttpOnly cookie.
 * Request -> read the cookie, hash it, find the Session row, check it isn't
 *            expired or revoked, load the user.
 * Log out -> mark the row revoked and delete the cookie.
 *
 * Unlike a JWT, revoking works instantly: delete the row and the cookie is dead.
 */

/** What the rest of the app may know about the logged-in user. No password hash! */
export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN";
  emailVerified: boolean;
  sessionId: string;
};

export async function createSession(userId: string, info: { ip: string; userAgent: string | null }) {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: { tokenHash: hashToken(token), userId, expiresAt, ipAddress: info.ip, userAgent: info.userAgent },
  });

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, // JavaScript in the page can't read it, so XSS can't steal it
    secure: process.env.NODE_ENV === "production", // HTTPS only in production
    sameSite: "lax", // not sent on cross-site POSTs: a big part of CSRF protection
    path: "/",
    expires: expiresAt,
  });
}

/**
 * Returns the logged-in user, or null.
 * React's cache() means: however many components call this during ONE request,
 * the database is asked only once.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
    // We read the clock next, so this must run at request time, not ahead of time.
  await io();

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { include: { role: true } } },
  });

  if (!session || session.revokedAt || session.expiresAt <= new Date()) return null;
  if (session.user.status !== "ACTIVE") return null; // suspended users are locked out at once

  // Remember when the session was last used, but at most once an hour (fewer writes).
  if (Date.now() - session.lastUsedAt.getTime() > 60 * 60 * 1000) {
    await prisma.session.update({ where: { id: session.id }, data: { lastUsedAt: new Date() } });
  }

  const { user } = session;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role.name === "ADMIN" ? "ADMIN" : "CUSTOMER",
    emailVerified: user.emailVerifiedAt !== null,
    sessionId: session.id,
  };
});

/** Ends the current session (this browser only). */
export async function destroyCurrentSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.updateMany({
      where: { tokenHash: hashToken(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
  store.delete(SESSION_COOKIE);
}

/** Ends every session of a user, optionally keeping one (the current browser). */
export async function revokeAllSessions(userId: string, exceptSessionId?: string) {
  await prisma.session.updateMany({
    where: { userId, revokedAt: null, ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}) },
    data: { revokedAt: new Date() },
  });
}
