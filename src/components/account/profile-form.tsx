"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { showServerErrors } from "@/components/auth/form-utils";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { updateProfileAction } from "@/lib/actions/auth-actions";
import type { ActionResult } from "@/lib/utils/action-result";
import { type ProfileInput, profileSchema } from "@/lib/validations/auth";
import { useHydrated } from "@/components/auth/use-hydrated";

export function ProfileForm({ name, phone, email }: { name: string; phone: string | null; email: string }) {
  const [result, setResult] = useState<ActionResult>();
  const [pending, startTransition] = useTransition();
  const hydrated = useHydrated();
  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema, undefined, { raw: true }),
    defaultValues: { name, phone: phone ?? "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) =>
    startTransition(async () => {
      const res = await updateProfileAction(values);
      setResult(res);
      showServerErrors(res, form.setError);
    }),
  );

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {result && <Alert tone={result.ok ? "success" : "error"}>{result.ok ? result.message : result.error}</Alert>}
      <FormField label="Email" value={email} readOnly disabled hint="Contact us to change your email address." />
      <FormField label="Full name" autoComplete="name" error={errors.name?.message} {...form.register("name")} />
      <FormField
        label="Mobile number (optional)"
        type="tel"
        autoComplete="tel"
        placeholder="98XXXXXXXX"
        error={errors.phone?.message}
        {...form.register("phone")}
      />
      <Button type="submit" disabled={pending || !hydrated} className="self-start">
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
