"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { logout } from "@/services/auth";

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    try {
      await logout();
    } finally {
      router.push("/login");
    }
  }

  return (
    <Button variant="secondary" onClick={handleClick} disabled={busy}>
      Log out
    </Button>
  );
}