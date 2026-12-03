"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { ApiError } from "@/lib/api";
import { validateEmail } from "@/lib/validation";
import { forgotPassword } from "@/services/auth";

export function ForgotPasswordForm() {
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "");

    const problem = validateEmail(email);
    setEmailError(problem);
    setFormError(null);
    if (problem) return;

    setSubmitting(true);
    try {
      await forgotPassword(email.trim());
      setSent(true);
    } catch (error) {
      setFormError(
        error instanceof ApiError ? error.message : "Could not reach the server. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-bold text-forest">Check your email</h1>
        <p className="text-sm text-muted" role="status">
          If an account exists for that address, we have sent a link to reset your password. The
          link is valid for one hour.
        </p>
        <Link href="/login" className="text-sm font-medium text-forest underline">
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-forest">Forgot your password?</h1>
        <p className="mt-1 text-sm text-muted">Enter your email and we will send you a reset link.</p>
      </div>

      {formError ? (
        <p role="alert" className="rounded-control border border-terracotta-deep bg-ivory px-3 py-2 text-sm text-terracotta-deep">
          {formError}
        </p>
      ) : null}

      <FormField name="email" label="Email" type="email" autoComplete="email" error={emailError} />

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting ? "Sending..." : "Send reset link"}
      </Button>

      <p className="text-center text-sm text-muted">
        <Link href="/login" className="font-medium text-forest underline">
          Back to log in
        </Link>
      </p>
    </form>
  );
}