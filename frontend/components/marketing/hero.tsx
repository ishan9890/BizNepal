import { DashboardPreview } from "@/components/marketing/dashboard-preview";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function Hero() {
  return (
    <section className="border-b border-line">
      <Container className="grid items-center gap-12 py-16 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta-deep">
            Business intelligence for Nepal
          </p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] text-forest sm:text-5xl">
            Understand Your Business. Predict What&apos;s Next.
          </h1>
          <p className="mt-6 max-w-md text-lg text-muted">
            Turn everyday business data into intelligent decisions. BizNepal AI helps Nepali
            businesses understand performance, forecast demand and discover opportunities.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/register" size="lg">
              Create account
            </ButtonLink>
            <ButtonLink href="/#how-it-works" size="lg" variant="secondary">
              See how it works
            </ButtonLink>
          </div>
          <p className="mt-6 text-sm text-muted">
            A portfolio project in active development. Features are being built in phases.
          </p>
        </div>
        <div className="lg:col-span-7">
          <DashboardPreview />
        </div>
      </Container>
    </section>
  );
}