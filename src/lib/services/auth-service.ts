import "server-only";
import type { EmailTokenPurpose } from "@/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { revokeAllSessions } from "@/lib/auth/session";
import { RESET_PASSWORD_MINUTES, VERIFY_EMAIL_HOURS } from "@/lib/auth/constants";
import { sendEmail } from "@/lib/mail/mailer";
import { passwordChangedTemplate, resetPasswordTemplate, verifyEmailTemplate } from "@/lib/mail/templates";
import { generateToken, hashToken } from "@/lib/security/tokens";

/**
 * AUTH SERVICE: the business rules of accounts.
 * It knows nothing about cookies, forms or HTTP. That's the job of the server
 * actions that call it. This separation makes the rules easy to test.
 */

export class EmailTakenError extends Error {}
export class InvalidTokenError extends Error {}
export class WrongPasswordError extends Error {}

const appUrl = () => process.env.APP_URL ?? "http://localhost:3000";

// A real Argon2id hash of a random string. When someone tries to log in with an
// email that doesn't exist, we still verify against this, so the response takes
// the same time and attackers can't learn which emails are registered.
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= hashPassword(generateToken()));

export async function registerUser(input: { name: string; email: string; password: string }) {
  const existing = await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (existing) throw new EmailTakenError();

  // The role is decided HERE, on the server. Nothing the browser sends can change it.
  const customerRole = await prisma.role.findUniqueOrThrow({ where: { name: "CUSTOMER" } });
  const passwordHash = await hashPassword(input.password);

  let user;
  try {
    user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        roleId: customerRole.id,
        cart: { create: {} },
        wishlist: { create: {} },
      },
    });
  } catch (error) {
    // Two sign-ups with the same email at the same instant: the UNIQUE constraint wins.
    if (error instanceof Error && "code" in error && error.code === "P2002") throw new EmailTakenError();
    throw error;
  }

  await sendVerificationEmail(user.id);
  return user;
}

/** Returns the user if the email and password match an ACTIVE account, else null. */
export async function authenticate(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  if (!user) {
    await verifyPassword(await getDummyHash(), password); // same timing either way
    return null;
  }
  const ok = await verifyPassword(user.passwordHash, password);
  if (!ok || user.status !== "ACTIVE") return null;
  return user;
}

/** Creates a single-use email token. Older unused tokens for the same purpose stop working. */
async function issueEmailToken(userId: string, purpose: EmailTokenPurpose, minutesValid: number) {
  const token = generateToken();
  await prisma.$transaction([
    prisma.emailToken.updateMany({
      where: { userId, purpose, usedAt: null },
      data: { usedAt: new Date() },
    }),
    prisma.emailToken.create({
      data: {
        userId,
        purpose,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + minutesValid * 60 * 1000),
      },
    }),
  ]);
  return token;
}

/**
 * Uses up a token and returns its user id. The UPDATE ... WHERE usedAt IS NULL is
 * atomic, so even two clicks at the same instant can't both succeed.
 */
async function consumeEmailToken(token: string, purpose: EmailTokenPurpose) {
  const tokenHash = hashToken(token);
  const claimed = await prisma.emailToken.updateMany({
    where: { tokenHash, purpose, usedAt: null, expiresAt: { gt: new Date() } },
    data: { usedAt: new Date() },
  });
  if (claimed.count !== 1) throw new InvalidTokenError();
  const row = await prisma.emailToken.findUniqueOrThrow({ where: { tokenHash } });
  return row.userId;
}

export async function sendVerificationEmail(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (user.emailVerifiedAt) return;
  const token = await issueEmailToken(user.id, "VERIFY_EMAIL", VERIFY_EMAIL_HOURS * 60);
  const url = `${appUrl()}/verify-email?token=${token}`;
  await sendEmail({ to: user.email, ...verifyEmailTemplate(user.name, url) });
}

export async function verifyEmail(token: string) {
  const userId = await consumeEmailToken(token, "VERIFY_EMAIL");
  await prisma.user.updateMany({
    where: { id: userId, emailVerifiedAt: null },
    data: { emailVerifiedAt: new Date() },
  });
}

/** Always "succeeds" from the outside, so it can't be used to discover accounts. */
export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.status !== "ACTIVE") return;
  const token = await issueEmailToken(user.id, "RESET_PASSWORD", RESET_PASSWORD_MINUTES);
  await sendEmail({ to: user.email, ...resetPasswordTemplate(user.name, `${appUrl()}/reset-password?token=${token}`) });
}

export async function resetPassword(token: string, newPassword: string) {
  const userId = await consumeEmailToken(token, "RESET_PASSWORD");
  const user = await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await hashPassword(newPassword) },
  });
  // Clicking a link sent to the inbox proves they own the address.
  await prisma.user.updateMany({
    where: { id: userId, emailVerifiedAt: null },
    data: { emailVerifiedAt: new Date() },
  });
  await revokeAllSessions(userId); // a reset logs out every device, including a thief's
  await sendEmail({ to: user.email, ...passwordChangedTemplate(user.name) });
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
  keepSessionId: string,
) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (!(await verifyPassword(user.passwordHash, currentPassword))) throw new WrongPasswordError();
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: await hashPassword(newPassword) } });
  await revokeAllSessions(userId, keepSessionId); // stay logged in here, log out elsewhere
  await sendEmail({ to: user.email, ...passwordChangedTemplate(user.name) });
}

/** Only name and phone can be edited here: never email, role or status. */
export async function updateProfile(userId: string, data: { name: string; phone: string | null }) {
  await prisma.user.update({ where: { id: userId }, data: { name: data.name, phone: data.phone } });
}
