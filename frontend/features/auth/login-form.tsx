"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { ApiError } from "@/lib/api";
import { validateLogin, type FieldErrors } from "@/lib/validation";
import { login } from "@/services/auth";

export function LoginForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors<"email" | "password">>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");

    const fieldErrors = validateLogin({ email, password });
    setErrors(fieldErrors);
    setFormError(null);
    if (Object.keys(fieldErrors).length > 0) return;

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.push("/dashboard");
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(
          error.status === 401 ? "Incorrect email or password." : error.message,
        );
      } else {
        setFormError("Could not reach the server. Please try again.");
      }
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-forest">Log in</h1>
        <p className="mt-1 text-sm text-muted">Welcome back to BizNepal AI.</p>
      </div>

      {formError ? (
        <p role="alert" className="rounded-control border border-terracotta-deep bg-ivory px-3 py-2 text-sm text-terracotta-deep">
          {formError}
        </p>
      ) : null}

      <FormField name="email" label="Email" type="email" autoComplete="email" error={errors.email} />
      <FormField
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password}
      />
      <p className="text-right text-sm">
        <Link href="/forgot-password" className="font-medium text-forest underline">
          Forgot password?
        </Link>
      </p>

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting ? "Logging in..." : "Log in"}
      </Button>

      <p className="text-center text-sm text-muted">
        New to BizNepal AI?{" "}
        <Link href="/register" className="font-medium text-forest underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}