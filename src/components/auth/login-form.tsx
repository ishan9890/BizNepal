"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { loginAction } from "@/lib/actions/auth-actions";
import type { ActionResult } from "@/lib/utils/action-result";
import { type LoginInput, loginSchema } from "@/lib/validations/auth";
import { showServerErrors } from "./form-utils";
import { useHydrated } from "@/components/auth/use-hydrated";

/**
 * A CLIENT component ("use client"): it runs in the browser so it can react to
 * typing. React Hook Form tracks the fields; zodResolver checks them with the same
 * Zod schema the server uses. On submit we call the server action, which checks
 * everything again and logs in.
 */
export function LoginForm({ adminOnly = false }: { adminOnly?: boolean }) {
  const [result, setResult] = useState<ActionResult>();
  const [pending, startTransition] = useTransition();
  const hydrated = useHydrated();
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema, undefined, { raw: true }),
    defaultValues: { email: "", password: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) =>
    startTransition(async () => {
      // Where to go after login (?next=/account/orders). Read straight from the URL;
      // the server checks it with safeRedirectPath, so a fake value can't harm.
      const next = new URLSearchParams(window.location.search).get("next") ?? undefined;
      // On success the action redirects, so we only get here if something failed.
      const res = await loginAction(values, { next: adminOnly ? "/admin" : next, adminOnly });
      setResult(res);
      showServerErrors(res, form.setError);
    }),
  );

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {result && !result.ok && <Alert tone="error">{result.error}</Alert>}
      <FormField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...form.register("email")} />
      <FormField
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...form.register("password")}
      />
      {!adminOnly && (
        <Link href="/forgot-password" className="-mt-2 self-end text-sm font-semibold text-forest underline-offset-4 hover:underline">
          Forgot password?
        </Link>
      )}
      <Button type="submit" size="lg" disabled={pending || !hydrated}>
        {pending ? "Logging in…" : "Log in"}
      </Button>
    </form>
  );
}
