import { apiFetch } from "@/lib/api";
import type { User } from "@/types/api";

export function register(input: { email: string; password: string; fullName: string }) {
  return apiFetch<User>("/auth/register", {
    method: "POST",
    body: { email: input.email, password: input.password, full_name: input.fullName },
  });
}

/** Logs in. The backend sets an httpOnly cookie; the returned token is deliberately ignored. */
export async function login(email: string, password: string): Promise<void> {
  await apiFetch<unknown>("/auth/login", { method: "POST", body: { email, password } });
}

export function logout() {
  return apiFetch<void>("/auth/logout", { method: "POST" });
}

export function getMe() {
  return apiFetch<User>("/me");
}