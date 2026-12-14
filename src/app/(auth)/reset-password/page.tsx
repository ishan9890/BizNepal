import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { Alert } from "@/components/ui/alert";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Choose a new password", referrer: "no-referrer" };

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <AuthCard title="Choose a new password" subtitle="After this, you'll be logged out on every device.">
      <Suspense>
        <ResetBody searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function ResetBody({ searchParams }: Pick<PageProps<"/reset-password">, "searchParams">) {
  const { token } = await searchParams;
  if (typeof token !== "string" || token.length < 20) {
    return (
      <div className="flex flex-col gap-4">
        <Alert tone="error">This link is incomplete. Open the link from the email again, or ask for a new one.</Alert>
        <ButtonLink href="/forgot-password" variant="secondary">
          Send a new link
        </ButtonLink>
      </div>
    );
  }
  return <ResetPasswordForm token={token} />;
}
