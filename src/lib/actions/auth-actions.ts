"use server";

/**
 * SERVER ACTIONS for accounts.
 *
 * A server action is a function that runs on the server but can be called from a
 * form in the browser, like a mini API endpoint that Next.js wires up for you.
 * Next.js only accepts them as POST requests from our own website (it compares
 * the Origin and Host headers), which protects them against CSRF.
 *
 * Each action follows the same recipe:
 *   1. rate limit   2. validate with Zod   3. call the service   4. set cookies / redirect
 */
import { redirect } from "next/navigation";
import { requireUser, safeRedirectPath } from "@/lib/auth/guards";
import { createSession, destroyCurrentSession, revokeAllSessions } from "@/lib/auth/session";
import { enforceRateLimit, RateLimitError, resetRateLimit } from "@/lib/security/rate-limit";
import { getRequestInfo } from "@/lib/security/request-info";
import * as auth from "@/lib/services/auth-service";
import { type ActionResult, invalidInput } from "@/lib/utils/action-result";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  profileSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validations/auth";

const tooMany = (e: RateLimitError): ActionResult => ({
  ok: false,
  error: `Too many attempts. Try again in ${Math.ceil(e.retryAfterSeconds / 60)} minute(s).`,
});

export async function registerAction(input: unknown): Promise<ActionResult> {
  const info = await getRequestInfo();
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    await enforceRateLimit(`register:ip:${info.ip}`, 10, 60 * 60);
    const user = await auth.registerUser(parsed.data);
    await createSession(user.id, info);
  } catch (error) {
    if (error instanceof RateLimitError) return tooMany(error);
    if (error instanceof auth.EmailTakenError) {
      return { ok: false, error: "That email is already registered.", fieldErrors: { email: "Already registered. Try logging in." } };
    }
    throw error;
  }
  redirect("/account?welcome=1");
}

export async function loginAction(
  input: unknown,
  options: { next?: string; adminOnly?: boolean } = {},
): Promise<ActionResult> {
  const info = await getRequestInfo();
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  const { email, password } = parsed.data;
  const invalid: ActionResult = { ok: false, error: "Wrong email or password." };

  try {
    // Two limits: one per IP (stops one attacker trying many accounts) and one per
    // email (stops many attackers guessing one account's password).
    await enforceRateLimit(`login:ip:${info.ip}`, 30, 15 * 60);
    await enforceRateLimit(`login:email:${email}`, 8, 15 * 60);
  } catch (error) {
    if (error instanceof RateLimitError) return tooMany(error);
    throw error;
  }

  const user = await auth.authenticate(email, password);
  // Same message for "no such email", "wrong password" and "not an admin":
  // never tell an attacker which part was wrong.
  if (!user) return invalid;
  if (options.adminOnly && user.role.name !== "ADMIN") return invalid;

  await resetRateLimit(`login:email:${email}`);
  await createSession(user.id, info);
  const fallback = user.role.name === "ADMIN" && options.adminOnly ? "/admin" : "/account";
  redirect(safeRedirectPath(options.next, fallback));
}

export async function logoutAction() {
  await destroyCurrentSession();
  redirect("/");
}

export async function logoutEverywhereAction() {
  const user = await requireUser();
  await revokeAllSessions(user.id);
  await destroyCurrentSession();
  redirect("/login?loggedOut=all");
}

export async function forgotPasswordAction(input: unknown): Promise<ActionResult> {
  const info = await getRequestInfo();
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  try {
    await enforceRateLimit(`forgot:ip:${info.ip}`, 10, 60 * 60);
    await enforceRateLimit(`forgot:email:${parsed.data.email}`, 3, 60 * 60);
  } catch (error) {
    if (error instanceof RateLimitError) return tooMany(error);
    throw error;
  }
  await auth.requestPasswordReset(parsed.data.email);
  return { ok: true, message: "If an account exists for that email, we've sent a reset link. Check your inbox." };
}

export async function resetPasswordAction(input: unknown): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  try {
    await auth.resetPassword(parsed.data.token, parsed.data.password);
  } catch (error) {
    if (error instanceof auth.InvalidTokenError) {
      return { ok: false, error: "This reset link is invalid, used or expired. Ask for a new one." };
    }
    throw error;
  }
  redirect("/login?reset=1");
}

export async function verifyEmailAction(token: string): Promise<ActionResult> {
  if (typeof token !== "string" || token.length < 20 || token.length > 100) {
    return { ok: false, error: "This link is invalid." };
  }
  try {
    await auth.verifyEmail(token);
  } catch (error) {
    if (error instanceof auth.InvalidTokenError) {
      return { ok: false, error: "This link is invalid, used or expired. Log in and ask for a new one." };
    }
    throw error;
  }
  return { ok: true, message: "Your email is confirmed. Thank you!" };
}

export async function resendVerificationAction(): Promise<ActionResult> {
  const user = await requireUser();
  if (user.emailVerified) return { ok: true, message: "Your email is already confirmed." };
  try {
    await enforceRateLimit(`resend:${user.id}`, 3, 60 * 60);
  } catch (error) {
    if (error instanceof RateLimitError) return tooMany(error);
    throw error;
  }
  await auth.sendVerificationEmail(user.id);
  return { ok: true, message: `We sent a new link to ${user.email}.` };
}

export async function changePasswordAction(input: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  try {
    await enforceRateLimit(`change-password:${user.id}`, 5, 15 * 60);
    await auth.changePassword(user.id, parsed.data.currentPassword, parsed.data.newPassword, user.sessionId);
  } catch (error) {
    if (error instanceof RateLimitError) return tooMany(error);
    if (error instanceof auth.WrongPasswordError) {
      return { ok: false, error: "Your current password is wrong.", fieldErrors: { currentPassword: "Wrong password" } };
    }
    throw error;
  }
  return { ok: true, message: "Password changed. You've been logged out on your other devices." };
}

export async function updateProfileAction(input: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  await auth.updateProfile(user.id, parsed.data);
  return { ok: true, message: "Profile saved." };
}
