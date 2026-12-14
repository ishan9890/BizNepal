"use client";

import { useState, useTransition } from "react";
import { Alert } from "@/components/ui/alert";
import { resendVerificationAction } from "@/lib/actions/auth-actions";
import type { ActionResult } from "@/lib/utils/action-result";

export function VerifyBanner({ email }: { email: string }) {
  const [result, setResult] = useState<ActionResult>();
  const [pending, startTransition] = useTransition();
  return (
    <Alert tone={result && !result.ok ? "error" : "info"}>
      {result ? (
        result.ok ? result.message : result.error
      ) : (
        <>
          Please confirm your email address. We sent a link to <strong>{email}</strong>. You&apos;ll need a
          confirmed email to place orders.{" "}
          <button
            type="button"
            disabled={pending}
            onClick={() => startTransition(async () => setResult(await resendVerificationAction()))}
            className="font-semibold text-forest underline underline-offset-4"
          >
            {pending ? "Sending…" : "Send it again"}
          </button>
        </>
      )}
    </Alert>
  );
}
