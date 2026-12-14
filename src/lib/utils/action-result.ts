import type { z } from "zod";

/**
 * Every server action returns this shape, so every form handles results the same way.
 * - ok: true            -> success, with an optional message to show
 * - ok: false           -> a general error message, plus per-field errors if any
 */
export type ActionResult =
  | { ok: true; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

/** Turns Zod's error list into { fieldName: "first message" } for the form. */
export function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    out[key] ??= issue.message;
  }
  return out;
}

export function invalidInput(error: z.ZodError): ActionResult {
  return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsFrom(error) };
}
