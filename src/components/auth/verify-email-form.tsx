"use client";

import { useState, useTransition } from "react";
import { Alert } from "@/components/ui/alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { verifyEmailAction } from "@/lib/actions/auth-actions";
import type { ActionResult } from "@/lib/utils/action-result";

/**
 * Why a button instead of verifying as soon as the page opens?
 * Some email apps and virus scanners "visit" every link in an email to check it.
 * If opening the page used up the token, the scanner would use it before you did.
 * A deliberate click (a POST) can't be triggered by a scanner.
 */
export function VerifyEmailForm({ token }: { token: string }) {
  const [result, setResult] = useState<ActionResult>();
  const [pending, startTransition] = useTransition();

  if (result?.ok) {
    return (
      <div className="flex flex-col gap-4">
        <Alert tone="success">{result.message}</Alert>
        <ButtonLink href="/account">Go to my account</ButtonLink>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {result && !result.ok && <Alert tone="error">{result.error}</Alert>}
      <Button
        size="lg"
        disabled={pending}
        onClick={() => startTransition(async () => setResult(await verifyEmailAction(token)))}
      >
        {pending ? "Confirming…" : "Confirm my email"}
      </Button>
    </div>
  );
}
