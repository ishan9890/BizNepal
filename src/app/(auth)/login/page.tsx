import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import { Alert } from "@/components/ui/alert";
import { safeRedirectPath } from "@/lib/auth/guards";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to see your orders, wishlist and saved addresses."
      footer={
        <>
          New here?{" "}
          <Link href="/register" className="font-semibold text-forest underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {/* The URL and the cookie are request data, so this part streams in. */}
        <Suspense>
          <LoginNotices searchParams={searchParams} />
        </Suspense>
        {/* The form itself is static: it shows instantly and never re-renders. */}
        <LoginForm />
      </div>
    </AuthCard>
  );
}

async function LoginNotices({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const params = await searchParams;
  if (await getCurrentUser()) redirect(safeRedirectPath(params.next, "/account")); // already logged in

  if (params.reset === "1") return <Alert tone="success">Password changed. Log in with your new password.</Alert>;
  if (params.loggedOut === "all") return <Alert tone="success">You&apos;ve been logged out on all devices.</Alert>;
  return null;
}
