"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { verifyEmail } from "@/services/auth";

type Status = "idle" | "working" | "done" | "error";

export function VerifyEmailForm() {
  const token = useSearchParams().get("token");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function confirm() {
    if (!token) return;
    setStatus("working");
    try {
      await verifyEmail(token);
      setStatus("done");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "Could not reach the server.");
      setStatus("error");
    }
  }

  if (!token) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-bold text-forest">Verification link incomplete</h1>
        <p className="text-sm text-muted">
          Open the link from your email exactly as it was sent, or request a new one from your
          dashboard.
        </p>
        <Link href="/dashboard" className="text-sm font-medium text-forest underline">
          Go to dashboard
        </Link>
      </div>
    );
  }

  if (status === "done") {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-bold text-forest">Email verified</h1>
        <p className="text-sm text-muted" role="status">Your email address is confirmed.</p>
        <Link href="/dashboard" className="text-sm font-medium text-forest underline">
          Go to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-forest">Confirm your email</h1>
        <p className="mt-1 text-sm text-muted">Press the button to finish verifying your address.</p>
      </div>
      {status === "error" ? (
        <p role="alert" className="rounded-control border border-terracotta-deep bg-ivory px-3 py-2 text-sm text-terracotta-deep">
          {message}. Log in and request a new link from your dashboard.
        </p>
      ) : null}
      <Button size="lg" className="w-full" onClick={confirm} disabled={status === "working"}>
        {status === "working" ? "Confirming..." : "Confirm my email"}
      </Button>
    </div>
  );
}