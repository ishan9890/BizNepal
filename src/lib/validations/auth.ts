import { z } from "zod";

/**
 * Zod schemas for every auth form.
 * The SAME schema runs twice: in the browser (instant error messages) and on the
 * server (the real check, because anyone can bypass the browser).
 */

const email = z
  .string()
  .trim()
  .min(1, "Enter your email address")
  .max(254, "That email address is too long")
  .pipe(z.email("Enter a valid email address"))
  .transform((value) => value.toLowerCase());

export const passwordRules = z
  .string()
  .min(10, "Use at least 10 characters")
  .max(128, "Use at most 128 characters")
  .refine((value) => /[a-zA-Z]/.test(value) && /[0-9]/.test(value), {
    message: "Use at least one letter and one number",
  });

const name = z.string().trim().min(2, "Enter your full name").max(80, "That name is too long");

const nepaliPhone = z
  .string()
  .trim()
  .regex(/^(\+977-?)?9[78]\d{8}$/, "Enter a Nepali mobile number, e.g. 9841234567")
  .or(z.literal(""))
  .transform((value) => value || null);

export const registerSchema = z
  .object({
    name,
    email,
    password: passwordRules,
    confirmPassword: z.string(),
  })
  // Unknown keys (like a sneaky "role": "ADMIN") are stripped by z.object by default.
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(128),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    token: z.string().min(20).max(100),
    password: passwordRules,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password").max(128),
    newPassword: passwordRules,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "Choose a password different from your current one",
    path: ["newPassword"],
  });

export const profileSchema = z.object({ name, phone: nepaliPhone });

export type RegisterInput = z.input<typeof registerSchema>;
export type LoginInput = z.input<typeof loginSchema>;
export type ForgotPasswordInput = z.input<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.input<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.input<typeof changePasswordSchema>;
export type ProfileInput = z.input<typeof profileSchema>;
