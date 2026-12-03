"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { logoutAll } from "@/services/auth";

export function LogoutAllButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setBusy(true);
    setError(null);
    try {
      await logoutAll();
      router.push("/login");
    } catch {
      setError("Could not sign out. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div>
      <Button variant="secondary" onClick={handleClick} disabled={busy}>
        Sign out of all devices
      </Button>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-terracotta-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}