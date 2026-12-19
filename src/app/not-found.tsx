import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SearchForm } from "@/components/layout/search-form";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { getCategories } from "@/lib/repositories/catalogue";

export const metadata: Metadata = { title: "Page not found" };

/**
 * Our 404 page. Next.js shows it for any URL that matches no route, and whenever a page
 * calls notFound() (a draft product, a deleted category). The status code is 404, so
 * search engines drop the URL, and Next.js adds <meta name="robots" content="noindex">.
 *
 * It lives at the app root, outside the (store) group, so it brings its own header and
 * footer. A dead end loses a customer; a search box and a few links keep them shopping.
 * It is a Server Component with plain links: Next.js ships this file with every page.
 */
export default async function NotFound() {
  const categories = await getCategories();
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex flex-1 flex-col">
        <Container className="flex flex-col items-center py-16 text-center lg:py-24">
          <p className="font-heading text-7xl font-extrabold tracking-[-0.04em] text-dhaka sm:text-8xl">404</p>
          <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">We couldn’t find that page</h1>
          <p className="mt-3 max-w-md text-stone">
            The link may be old, or the product may no longer be for sale. Try a search, or start from one of these.
          </p>

          <div className="mt-8 w-full max-w-md">
            <SearchForm id="not-found-search" />
          </div>

          <ul className="mt-8 flex max-w-xl flex-wrap justify-center gap-2" aria-label="Shop by category">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/shop?category=${c.slug}`}
                  className="inline-flex h-9 items-center rounded-pill border border-line bg-white px-4 text-sm font-medium text-ink hover:border-forest"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/">Go to the home page</ButtonLink>
            <ButtonLink href="/shop" variant="secondary">
              Browse all products
            </ButtonLink>
          </div>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
