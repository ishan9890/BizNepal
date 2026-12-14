import { Suspense } from "react";
import { LogoutButton } from "@/components/auth/logout-buttons";
import { Logo } from "@/components/ui/logo";
import { requireAdmin } from "@/lib/auth/guards";

/**
 * Every page under /admin (except /admin/login) uses this layout.
 * The guard runs in AdminGate on the server, so no admin page can render for a
 * customer, however they reach the URL.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-ivory">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="rounded-full bg-forest px-2 py-0.5 text-xs font-semibold text-white">Admin</span>
          </div>
          <LogoutButton variant="ghost" />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Suspense fallback={<p className="text-muted">Checking access…</p>}>
          <AdminGate>{children}</AdminGate>
        </Suspense>
      </main>
    </div>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}
