"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { ApiError } from "@/lib/api";
import { MIN_PASSWORD_LENGTH, validateRegistration, type FieldErrors } from "@/lib/validation";
import { login, register } from "@/services/auth";

export function RegisterForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors<"fullName" | "email" | "password">>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fullName = String(data.get("fullName") ?? "");
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");

    const fieldErrors = validateRegistration({ fullName, email, password });
    setErrors(fieldErrors);
    setFormError(null);
    if (Object.keys(fieldErrors).length > 0) return;

    setSubmitting(true);
    try {
      await register({ fullName: fullName.trim(), email: email.trim(), password });
      await login(email.trim(), password);
      router.push("/dashboard");
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setErrors({ email: "An account with this email already exists." });
      } else if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError("Could not reach the server. Please try again.");
      }
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-forest">Create your account</h1>
        <p className="mt-1 text-sm text-muted">You can set up your business after signing up.</p>
      </div>

      {formError ? (
        <p role="alert" className="rounded-control border border-terracotta-deep bg-ivory px-3 py-2 text-sm text-terracotta-deep">
          {formError}
        </p>
      ) : null}

      <FormField name="fullName" label="Full name" autoComplete="name" error={errors.fullName} />
      <FormField name="email" label="Email" type="email" autoComplete="email" error={errors.email} />
      <FormField
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        error={errors.password}
      />

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting ? "Creating account..." : "Create account"}
      </Button>

      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-forest underline">
          Log in
        </Link>
      </p>
    </form>
  );
}