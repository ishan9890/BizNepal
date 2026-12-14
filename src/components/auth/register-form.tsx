"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { registerAction } from "@/lib/actions/auth-actions";
import type { ActionResult } from "@/lib/utils/action-result";
import { type RegisterInput, registerSchema } from "@/lib/validations/auth";
import { showServerErrors } from "./form-utils";
import { useHydrated } from "@/components/auth/use-hydrated";

export function RegisterForm() {
  const [result, setResult] = useState<ActionResult>();
  const [pending, startTransition] = useTransition();
  const hydrated = useHydrated();
  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema, undefined, { raw: true }),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) =>
    startTransition(async () => {
      const res = await registerAction(values);
      setResult(res);
      showServerErrors(res, form.setError);
    }),
  );

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {result && !result.ok && <Alert tone="error">{result.error}</Alert>}
      <FormField label="Full name" autoComplete="name" error={errors.name?.message} {...form.register("name")} />
      <FormField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...form.register("email")} />
      <FormField
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 10 characters, with a letter and a number."
        error={errors.password?.message}
        {...form.register("password")}
      />
      <FormField
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...form.register("confirmPassword")}
      />
      <Button type="submit" size="lg" disabled={pending || !hydrated}>
        {pending ? "Creating your account…" : "Create account"}
      </Button>
    </form>
  );
}
