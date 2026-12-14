import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import { Alert } from "@/components/ui/alert";

// no-referrer: the token in the URL is never leaked to other sites through the Referer header.
export const metadata: Metadata = { title: "Confirm your email", referrer: "no-referrer" };

export default function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  return (
    <AuthCard title="Confirm your email" subtitle="One click and you're done.">
      <Suspense>
        <VerifyBody searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function VerifyBody({ searchParams }: Pick<PageProps<"/verify-email">, "searchParams">) {
  const { token } = await searchParams;
  if (typeof token !== "string" || token.length < 20) {
    return <Alert tone="error">This link is incomplete. Open the link from the email again.</Alert>;
  }
  return <VerifyEmailForm token={token} />;
}
