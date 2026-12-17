import { UserRound } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/session";

/** Reads the session cookie, so it renders inside <Suspense> (see site-header). */
export async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="flex items-center gap-1 sm:gap-2">
        <ButtonLink href="/login" variant="ghost" size="sm">
          Log in
        </ButtonLink>
        {/* A wrapper controls visibility: the button's own inline-flex would fight "hidden". */}
        <span className="hidden sm:block">
          <ButtonLink href="/register" size="sm">
            Sign up
          </ButtonLink>
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1">
      {user.role === "ADMIN" && (
        <ButtonLink href="/admin" variant="ghost" size="sm">
          Admin
        </ButtonLink>
      )}
      <Link href="/account" className="flex items-center gap-2 rounded-control px-2.5 py-2 text-sm font-semibold text-forest hover:bg-mist">
        <UserRound size={18} aria-hidden="true" />
        <span className="max-w-28 truncate">{user.name.split(" ")[0]}</span>
        <span className="sr-only">: my account</span>
      </Link>
    </div>
  );
}

export function UserMenuFallback() {
  return <div className="h-9 w-24 animate-pulse rounded-control bg-mist sm:w-36" aria-hidden="true" />;
}
