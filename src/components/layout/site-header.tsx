import { Suspense } from "react";
import { Logo } from "@/components/ui/logo";
import { UserMenu, UserMenuFallback } from "./user-menu";

/**
 * The header is part of the instant "static shell" of every page. Only the user
 * menu needs the cookie, so only it waits, inside <Suspense>, while the rest of
 * the page shows immediately. (A Next.js 16 "Cache Components" rule.)
 */
export function SiteHeader() {
  return (
    <header className="border-b border-line bg-ivory/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <Suspense fallback={<UserMenuFallback />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}
