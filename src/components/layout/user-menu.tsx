import { UserRound } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/session";

/** Reads the session cookie, so it must render inside <Suspense> (see site-header). */
export async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <ButtonLink href="/login" variant="ghost" size="sm">
          Log in
        </ButtonLink>
        <ButtonLink href="/register" size="sm">
          Sign up
        </ButtonLink>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      {user.role === "ADMIN" && (
        <ButtonLink href="/admin" variant="ghost" size="sm">
          Admin
        </ButtonLink>
      )}
      <Link
        href="/account"
        className="flex items-center gap-2 rounded-control px-3 py-2 text-sm font-semibold text-forest hover:bg-sage"
      >
        <UserRound size={18} aria-hidden="true" />
        <span className="max-w-32 truncate">{user.name.split(" ")[0]}</span>
      </Link>
    </div>
  );
}

export function UserMenuFallback() {
  return <div className="h-9 w-36 animate-pulse rounded-control bg-sage/60" aria-hidden="true" />;
}
