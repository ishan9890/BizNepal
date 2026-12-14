import type { Metadata } from "next";
import { Suspense } from "react";
import { ChangePasswordForm } from "@/components/account/change-password-form";
import { ProfileForm } from "@/components/account/profile-form";
import { VerifyBanner } from "@/components/account/verify-banner";
import { LogoutButton, LogoutEverywhereButton } from "@/components/auth/logout-buttons";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "My account" };

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <Suspense fallback={<p className="text-muted">Loading your account…</p>}>
        <AccountBody searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function AccountBody({ searchParams }: Pick<PageProps<"/account">, "searchParams">) {
  // The real protection: runs on the server for every request.
  const user = await requireUser("/account");
  const { welcome } = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">My account</p>
          <h1 className="text-3xl font-extrabold text-forest">Namaste, {user.name.split(" ")[0]}</h1>
        </div>
        <LogoutButton />
      </div>

      {welcome === "1" && <Alert tone="success">Your account is ready. Welcome to BizNepal Store!</Alert>}
      {!user.emailVerified && <VerifyBanner email={user.email} />}

      <Card aria-labelledby="profile-heading">
        <h2 id="profile-heading" className="text-lg font-bold text-forest">Profile</h2>
        <div className="mt-5">
          <ProfileForm name={user.name} phone={user.phone} email={user.email} />
        </div>
      </Card>

      <Card aria-labelledby="password-heading">
        <h2 id="password-heading" className="text-lg font-bold text-forest">Change password</h2>
        <div className="mt-5">
          <ChangePasswordForm />
        </div>
      </Card>

      <Card aria-labelledby="security-heading">
        <h2 id="security-heading" className="text-lg font-bold text-forest">Security</h2>
        <p className="mt-2 text-sm text-muted">
          Lost a phone, or logged in on a shared computer? This ends every session, including this one.
        </p>
        <div className="mt-4">
          <LogoutEverywhereButton />
        </div>
      </Card>
    </div>
  );
}
