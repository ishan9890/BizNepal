"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { forgotPasswordAction } from "@/lib/actions/auth-actions";
import type { ActionResult } from "@/lib/utils/action-result";
import { type ForgotPasswordInput, forgotPasswordSchema } from "@/lib/validations/auth";
import { showServerErrors } from "./form-utils";
import { useHydrated } from "@/components/auth/use-hydrated";

export function ForgotPasswordForm() {
  const [result, setResult] = useState<ActionResult>();
  const [pending, startTransition] = useTransition();
  const hydrated = useHydrated();
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema, undefined, { raw: true }),
    defaultValues: { email: "" },
  });

  const onSubmit = form.handleSubmit((values) =>
    startTransition(async () => {
      const res = await forgotPasswordAction(values);
      setResult(res);
      showServerErrors(res, form.setError);
    }),
  );

  if (result?.ok) return <Alert tone="success">{result.message}</Alert>;

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {result && !result.ok && <Alert tone="error">{result.error}</Alert>}
      <FormField
        label="Email"
        type="email"
        autoComplete="email"
        error={form.formState.errors.email?.message}
        {...form.register("email")}
      />
      <Button type="submit" size="lg" disabled={pending || !hydrated}>
        {pending ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}
