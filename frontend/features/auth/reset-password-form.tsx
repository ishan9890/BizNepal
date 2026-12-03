// frontend\features\auth\reset-password-form.tsx  (complete file; my previous message was cut off while showing it)
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { ApiError } from "@/lib/api";
import { MIN_PASSWORD_LENGTH, validateReset, type FieldErrors } from "@/lib/validation";
import { resetPassword } from "@/services/auth";

export function ResetPasswordForm() {
  const token = useSearchParams().get("token");
  const [errors, setErrors] = useState<FieldErrors<"password" | "confirm">>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirm") ?? "");

    const fieldErrors = validateReset({ password, confirm });
    setErrors(fieldErrors);
    setFormError(null);
    if (Object.keys(fieldErrors).length > 0) return;

    setSubmitting(true);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? `${error.message}. Request a new link if this one has expired.`
          : "Could not reach the server. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!token) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-bold text-forest">Reset link incomplete</h1>
        <p className="text-sm text-muted">
          This page needs the link from your email exactly as it was sent.
        </p>
        <Link href="/forgot-password" className="text-sm font-medium text-forest underline">
          Request a new link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-bold text-forest">Password changed</h1>
        <p className="text-sm text-muted" role="status">
          Your password has been changed. You were signed out on every device.
        </p>
        <Link href="/login" className="text-sm font-medium text-forest underline">
          Log in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-forest">Choose a new password</h1>
        <p className="mt-1 text-sm text-muted">
          Changing your password signs you out everywhere.
        </p>
      </div>

      {formError ? (
        <p role="alert" className="rounded-control border border-terracotta-deep bg-ivory px-3 py-2 text-sm text-terracotta-deep">
          {formError}
        </p>
      ) : null}

      <FormField
        name="password"
        label="New password"
        type="password"
        autoComplete="new-password"
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        error={errors.password}
      />
      <FormField
        name="confirm"
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        error={errors.confirm}
      />

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting ? "Saving..." : "Change password"}
      </Button>
    </form>
  );
}