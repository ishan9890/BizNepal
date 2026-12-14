import "server-only";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser, type CurrentUser } from "./session";

/**
 * AUTHORIZATION GUARDS: call these at the top of every protected page, server
 * action and route handler. They run on the SERVER, so they can't be skipped by
 * editing the page in the browser.
 *
 * Authentication = WHO are you? (logging in)
 * Authorization  = WHAT may you do? (these guards)
 */

/** Logged-in customers or admins. Otherwise: go to login, then come back. */
export async function requireUser(returnTo = "/account"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return user;
}

/**
 * Admins only. A logged-in customer gets a plain 404, so the admin area doesn't
 * even admit that it exists.
 */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "ADMIN") notFound();
  return user;
}

/** For server actions, which should return an error instead of redirecting. */
export async function getAdminOrNull(): Promise<CurrentUser | null> {
  const user = await getCurrentUser();
  return user?.role === "ADMIN" ? user : null;
}

export { safeRedirectPath } from "@/lib/security/safe-redirect";
