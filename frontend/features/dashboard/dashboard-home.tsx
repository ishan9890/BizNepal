"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Container } from "@/components/ui/container";
import { LogoutAllButton } from "@/features/auth/logout-all-button";
import { VerifyBanner } from "@/features/auth/verify-banner";
import { CreateBusinessForm } from "@/features/dashboard/create-business-form";
import { ApiError } from "@/lib/api";
import { getMe } from "@/services/auth";
import { listBusinesses } from "@/services/businesses";
import type { BusinessWithRole, User } from "@/types/api";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; user: User; businesses: BusinessWithRole[] };

export function DashboardHome() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [user, businesses] = await Promise.all([getMe(), listBusinesses()]);
        if (!cancelled) setState({ status: "ready", user, businesses });
      } catch (error) {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/login"); // not logged in, and the session could not be renewed
          return;
        }
        setState({ status: "error" });
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (state.status === "loading") {
    return (
      <Container className="py-12">
        <p className="text-muted" role="status">Loading your account...</p>
      </Container>
    );
  }

  if (state.status === "error") {
    return (
      <Container className="py-12">
        <p role="alert" className="text-terracotta-deep">
          Something went wrong loading your account. Check that the backend is running, then
          refresh.
        </p>
      </Container>
    );
  }

  const { user, businesses } = state;
  const firstName = user.full_name.split(" ")[0];

  return (
    <Container className="space-y-10 py-12">
      <div>
        <h1 className="text-3xl font-bold text-forest">Welcome, {firstName}</h1>
        <p className="mt-1 text-sm text-muted">{user.email}</p>
      </div>

      {user.email_verified_at === null ? <VerifyBanner /> : null}

      <section aria-labelledby="businesses-heading">
        <h2 id="businesses-heading" className="text-lg font-bold text-forest">
          Your businesses
        </h2>
        {businesses.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            You have no businesses yet. Create your first one below.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-line rounded-card border border-line bg-white">
            {businesses.map((business) => (
              <li key={business.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="font-medium text-charcoal">{business.name}</p>
                  <p className="text-sm capitalize text-muted">
                    {business.industry} &middot; {business.currency}
                  </p>
                </div>
                <span className="rounded-control bg-sage px-2 py-0.5 text-xs font-medium capitalize text-forest">
                  {business.role}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="create-heading">
        <h2 id="create-heading" className="text-lg font-bold text-forest">
          Create a business
        </h2>
        <div className="mt-4">
          <CreateBusinessForm
            onCreated={(business) =>
              setState((current) =>
                current.status === "ready"
                  ? { ...current, businesses: [...current.businesses, business] }
                  : current,
              )
            }
          />
        </div>
      </section>

      <section aria-labelledby="security-heading">
        <h2 id="security-heading" className="text-lg font-bold text-forest">
          Security
        </h2>
        <p className="mt-1 max-w-md text-sm text-muted">
          Ends every active login for your account on every device, including this one.
        </p>
        <div className="mt-4">
          <LogoutAllButton />
        </div>
      </section>
    </Container>
  );
}