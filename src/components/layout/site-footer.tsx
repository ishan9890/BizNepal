import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { getCategories } from "@/lib/repositories/catalogue";

const HELP = [
  { href: "/shipping-returns", label: "Shipping and returns" },
  { href: "/faq", label: "Questions and answers" },
  { href: "/contact", label: "Contact us" },
];
const ABOUT = [
  { href: "/about", label: "About BizNepal Store" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms and conditions" },
];

export async function SiteFooter() {
  const categories = await getCategories();
  const columns = [
    { title: "Shop", links: [{ href: "/shop", label: "All products" }, ...categories.map((c) => ({ href: `/shop?category=${c.slug}`, label: c.name }))] },
    { title: "Help", links: HELP },
    { title: "Company", links: ABOUT },
  ];

  return (
    <footer className="mt-auto bg-forest text-white">
      <div className="dhaka-band" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)] lg:px-8">
        <div className="max-w-xs">
          <Logo tone="light" />
          <p className="mt-4 text-sm leading-relaxed text-white/75">
            Tea, textiles, crafts and pantry goods from Nepali makers, packed in Kathmandu and delivered across Nepal.
          </p>
          <p className="mt-4 text-sm text-white/75">Pay with Khalti, eSewa or cash on delivery.</p>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="font-heading text-sm font-bold text-marigold">{col.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-white/85 hover:text-white hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/15">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-white/65 sm:px-6 lg:px-8">
          © 2026 BizNepal Store. Prices in Nepali rupees and include VAT.
        </p>
      </div>
    </footer>
  );
}
