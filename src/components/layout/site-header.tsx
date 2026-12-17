import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/ui/logo";
import { getCategories } from "@/lib/repositories/catalogue";
import { MobileMenu } from "./mobile-menu";
import { SearchForm } from "./search-form";
import { UserMenu, UserMenuFallback } from "./user-menu";

/** Shorter names for the desktop bar, where space is tight. */
const SHORT: Record<string, string> = {
  "tea-and-coffee": "Tea & coffee",
  handicrafts: "Handicrafts",
  clothing: "Clothing",
  "home-and-kitchen": "Home",
  "spices-and-food": "Spices & food",
  wellness: "Wellness",
};

/**
 * Everything here except the user menu is the same for every visitor, so it's
 * part of the instant static shell. Only <UserMenu> reads the cookie, inside Suspense.
 */
export async function SiteHeader() {
  const categories = await getCategories();
  return (
    <header className="relative z-30 bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-control focus:bg-forest focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <div className="dhaka-band" aria-hidden="true" />
      <div className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:gap-8 lg:px-8">
          <MobileMenu categories={categories} />
          <Logo />
          <div className="hidden flex-1 md:block md:max-w-md lg:max-w-sm xl:max-w-md">
            <SearchForm />
          </div>
          <div className="ml-auto">
            <Suspense fallback={<UserMenuFallback />}>
              <UserMenu />
            </Suspense>
          </div>
        </div>
      </div>
      <nav aria-label="Categories" className="hidden border-b border-line lg:block">
        <ul className="mx-auto flex max-w-7xl items-center gap-1 px-6 lg:px-8">
          <li>
            <Link href="/shop" className="block px-3 py-3 text-sm font-semibold text-forest hover:text-forest-soft">
              Shop all
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/shop?category=${c.slug}`} className="block px-3 py-3 text-sm text-ink hover:text-forest">
                {SHORT[c.slug] ?? c.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-b border-line px-4 py-3 sm:px-6 md:hidden">
        <SearchForm id="site-search-mobile" />
      </div>
    </header>
  );
}
