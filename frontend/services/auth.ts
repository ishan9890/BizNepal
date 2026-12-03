import { apiFetch } from "@/lib/api";
import type { User } from "@/types/api";

export function register(input: { email: string; password: string; fullName: string }) {
  return apiFetch<User>("/auth/register", {
    method: "POST",
    body: { email: input.email, password: input.password, full_name: input.fullName },
  });
}

/** Logs in. The backend sets httpOnly cookies; the returned token is deliberately ignored. */
export async function login(email: string, password: string): Promise<void> {
  await apiFetch<unknown>("/auth/login", { method: "POST", body: { email, password } });
}

export function logout() {
  return apiFetch<void>("/auth/logout", { method: "POST" });
}

export function logoutAll() {
  return apiFetch<void>("/auth/logout-all", { method: "POST" });
}

export function getMe() {
  return apiFetch<User>("/me");
}

export function verifyEmail(token: string) {
  return apiFetch<unknown>("/auth/verify-email", { method: "POST", body: { token } });
}

export function resendVerification() {
  return apiFetch<unknown>("/auth/resend-verification", { method: "POST" });
}

export function forgotPassword(email: string) {
  return apiFetch<unknown>("/auth/forgot-password", { method: "POST", body: { email } });
}

export function resetPassword(token: string, password: string) {
  return apiFetch<unknown>("/auth/reset-password", { method: "POST", body: { token, password } });
}