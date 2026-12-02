"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormField, SelectField } from "@/components/ui/form-field";
import { ApiError } from "@/lib/api";
import { INDUSTRIES } from "@/lib/constants";
import { validateBusinessName } from "@/lib/validation";
import { createBusiness } from "@/services/businesses";
import type { BusinessWithRole } from "@/types/api";

type Props = { onCreated: (business: BusinessWithRole) => void };

export function CreateBusinessForm({ onCreated }: Props) {
  const [nameError, setNameError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "");
    const industry = String(data.get("industry") ?? "other");

    const problem = validateBusinessName(name);
    setNameError(problem);
    setFormError(null);
    if (problem) return;

    setSubmitting(true);
    try {
      const business = await createBusiness({ name: name.trim(), industry });
      onCreated({ ...business, role: "owner" }); // the creator is always the owner
      form.reset();
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-md space-y-5">
      {formError ? (
        <p role="alert" className="rounded-control border border-terracotta-deep bg-ivory px-3 py-2 text-sm text-terracotta-deep">
          {formError}
        </p>
      ) : null}
      <FormField name="name" label="Business name" error={nameError} />
      <SelectField name="industry" label="Industry" options={INDUSTRIES} defaultValue="grocery" />
      <Button type="submit" disabled={submitting}>
        {submitting ? "Creating..." : "Create business"}
      </Button>
    </form>
  );
}