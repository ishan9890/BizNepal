"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { resendVerification } from "@/services/auth";

type Status = "idle" | "sending" | "sent" | "error";

export function VerifyBanner() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function handleResend() {
    setStatus("sending");
    setMessage(null);
    try {
      await resendVerification();
      setStatus("sent");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Could not reach the server.");
      setStatus("error");
    }
  }

  return (
    <div role="status" className="rounded-card border border-terracotta-deep bg-white p-4">
      <p className="font-medium text-charcoal">Please verify your email address</p>
      <p className="mt-1 text-sm text-muted">
        We sent a link when you signed up. A verified address lets you recover your account if you
        forget your password.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={handleResend} disabled={status === "sending" || status === "sent"}>
          {status === "sending" ? "Sending..." : status === "sent" ? "Email sent" : "Resend verification email"}
        </Button>
        {status === "sent" ? (
          <span className="text-sm text-muted">Check your inbox for the new link.</span>
        ) : null}
        {status === "error" ? <span className="text-sm text-terracotta-deep">{message}</span> : null}
      </div>
    </div>
  );
}