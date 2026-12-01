import Link from "next/link";
import { Menu } from "lucide-react";
import { Logo } from "@/components/marketing/logo";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export const NAV_LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#intelligence", label: "Intelligence" },
  { href: "/#industries", label: "Industries" },
  { href: "/#how-it-works", label: "How it works" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted hover:text-forest"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ButtonLink href="/login" variant="ghost">
            Log in
          </ButtonLink>
          <ButtonLink href="/register">Create account</ButtonLink>
        </div>

        {/* Mobile menu: a native <details> element, so it needs no JavaScript. */}
        <details className="relative md:hidden">
          <summary
            aria-label="Open menu"
            className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-control text-forest hover:bg-sage [&::-webkit-details-marker]:hidden"
          >
            <Menu size={22} aria-hidden="true" />
          </summary>
          <div className="absolute right-0 mt-2 w-60 rounded-card border border-line bg-white p-2 shadow-sm">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block rounded-control px-3 py-2 text-sm text-charcoal hover:bg-sage"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-line pt-2">
              <ButtonLink href="/login" variant="secondary">
                Log in
              </ButtonLink>
              <ButtonLink href="/register">Create account</ButtonLink>
            </div>
          </div>
        </details>
      </Container>
    </header>
  );
}