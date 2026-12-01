import Link from "next/link";
import { Logo } from "@/components/marketing/logo";
import { Container } from "@/components/ui/container";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/#features", label: "Features" },
      { href: "/#intelligence", label: "Intelligence" },
      { href: "/#industries", label: "Industries" },
      { href: "/#how-it-works", label: "How it works" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Log in" },
      { href: "/register", label: "Create account" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-sage/40">
      <Container className="grid gap-10 py-12 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted">
            Business intelligence for Nepali businesses: sales, inventory, customers and forecasts
            in one place.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-sm font-bold text-forest">{column.title}</h2>
            <ul className="mt-4 space-y-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted hover:text-forest">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <div className="border-t border-line">
        <Container className="py-4 text-xs text-muted">
          &copy; 2026 BizNepal AI. A portfolio project in active development.
        </Container>
      </div>
    </footer>
  );
}