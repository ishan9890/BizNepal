import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

/** Same login logic, but adminOnly: a customer's correct password is still refused here. */
export default function AdminLoginPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-forest px-4 py-12">
      <div className="mb-8 rounded-card bg-ivory px-4 py-2">
        <Logo />
      </div>
      <div className="w-full max-w-md">
        <AuthCard title="Admin sign in" subtitle="Staff only. Every admin action is recorded in the audit log.">
          <LoginForm adminOnly />
        </AuthCard>
      </div>
    </main>
  );
}
