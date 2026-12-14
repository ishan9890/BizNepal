import { Button } from "@/components/ui/button";
import { logoutAction, logoutEverywhereAction } from "@/lib/actions/auth-actions";

/**
 * Plain <form action={serverAction}>: works even before JavaScript loads.
 * Logging out is a POST, never a link (GET), so another website can't log you out
 * with a hidden image tag.
 */
export function LogoutButton({ variant = "secondary" }: { variant?: "secondary" | "ghost" }) {
  return (
    <form action={logoutAction}>
      <Button type="submit" variant={variant} size="sm">
        Log out
      </Button>
    </form>
  );
}

export function LogoutEverywhereButton() {
  return (
    <form action={logoutEverywhereAction}>
      <Button type="submit" variant="danger" size="sm">
        Log out on all devices
      </Button>
    </form>
  );
}
