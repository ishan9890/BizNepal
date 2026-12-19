import { SearchX, SlidersHorizontal } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductGrid } from "@/components/products/product-card";
import { ActiveFilters } from "@/components/shop/active-filters";
import { FilterPanel } from "@/components/shop/filter-panel";
import { Pagination } from "@/components/shop/pagination";
import { SortSelect } from "@/components/shop/sort-select";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { getBrandFacets, getCategories, searchProducts } from "@/lib/repositories/catalogue";
import { cn } from "@/lib/utils/cn";
import { pageRange } from "@/lib/utils/pagination";
import { activeFilterCount, PAGE_SIZE, parseShopQuery, shopHref, type ShopQuery } from "@/lib/validations/shop-query";

export const metadata: Metadata = { title: "Shop" };

/**
 * /shop?category=handicrafts&brand=Patan+Metalworks&min=1000&max=5000&rating=4&sort=price-asc&page=2
 *
 * The URL holds every filter, so a filtered page can be bookmarked, shared, and opened
 * in a new tab, and the browser's Back button undoes the last change. The server reads
 * the URL, asks the database for one page of results, and sends finished HTML.
 */
export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <Container className="py-10 lg:py-14">
      <Suspense fallback={<ShopSkeleton />}>
        <ShopResults searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function ShopResults({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
  const query = parseShopQuery(await searchParams);
  const [categories, brands, result] = await Promise.all([
    getCategories(),
    getBrandFacets({ q: query.q, category: query.category }),
    searchProducts(query),
  ]);
  // The page we actually show: "?page=99" of a 3-page list shows page 3.
  const shown: ShopQuery = { ...query, page: result.page };
  const current = categories.find((c) => c.slug === query.category);
  const title = query.q ? `Results for “${query.q}”` : (current?.name ?? "All products");
  const { from, to } = pageRange(result.page, result.total, PAGE_SIZE);
  const filterCount = activeFilterCount(query);
  // The forms use defaultValue/defaultChecked, which React reads only once. Keying them by the
  // URL gives them a fresh start whenever the filters change (for example after "Clear").
  const formKey = shopHref(shown);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">{title}</h1>
        {current && !query.q && <p className="mt-2 max-w-2xl text-stone">{current.description}</p>}
      </div>

      <nav aria-label="Filter by category">
        <ul className="flex flex-wrap gap-2">
          <li>
            <FilterChip href={shopHref(query, { category: undefined, brands: [], page: 1 })} active={!query.category}>
              All
            </FilterChip>
          </li>
          {categories.map((c) => (
            // Brands differ between categories, so switching category clears the brand filter.
            <li key={c.slug}>
              <FilterChip href={shopHref(query, { category: c.slug, brands: [], page: 1 })} active={c.slug === query.category}>
                {c.name}
              </FilterChip>
            </li>
          ))}
        </ul>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-10">
        <aside className="hidden lg:block" aria-label="Filters">
          <FilterPanel key={formKey} query={shown} brands={brands} idPrefix="desktop" />
        </aside>

        <div className="flex min-w-0 flex-col gap-6">
          {/* Phones and tablets: the same filters, folded away in a native <details>. */}
          <details className="group rounded-card border border-line bg-white lg:hidden">
            <summary className="flex h-12 cursor-pointer list-none items-center gap-2 px-4 font-semibold [&::-webkit-details-marker]:hidden">
              <SlidersHorizontal size={18} aria-hidden="true" />
              Filters{filterCount > 0 && ` (${filterCount})`}
              <span className="ml-auto text-sm font-normal text-stone group-open:hidden">Show</span>
              <span className="ml-auto hidden text-sm font-normal text-stone group-open:inline">Hide</span>
            </summary>
            <div className="border-t border-line p-4">
              <FilterPanel key={formKey} query={shown} brands={brands} idPrefix="mobile" />
            </div>
          </details>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-stone" aria-live="polite">
              {result.total === 0
                ? "0 products"
                : result.pageCount > 1
                  ? `Showing ${from}–${to} of ${result.total} products`
                  : `${result.total} ${result.total === 1 ? "product" : "products"}`}
            </p>
            <SortSelect key={formKey} query={shown} />
          </div>

          <ActiveFilters query={shown} />

          {result.products.length > 0 ? (
            <>
              <ProductGrid products={result.products} priorityCount={3} className="lg:grid-cols-3" />
              <Pagination query={shown} page={result.page} pageCount={result.pageCount} />
            </>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No products match"
              action={
                <ButtonLink href="/shop" variant="secondary">
                  See all products
                </ButtonLink>
              }
            >
              Try a shorter word, remove a filter, or look in another category.
            </EmptyState>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterChip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex h-9 items-center rounded-pill border px-4 text-sm font-medium transition-colors",
        active ? "border-forest bg-forest text-white" : "border-line bg-white text-ink hover:border-forest",
      )}
    >
      {children}
    </Link>
  );
}

/** A grey outline of the page while results load: no layout jump when they arrive. */
function ShopSkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-busy="true" aria-label="Loading products">
      <div className="h-10 w-64 animate-pulse rounded-control bg-mist" />
      <div className="grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-10">
        <div className="hidden h-96 animate-pulse rounded-card bg-mist lg:block" />
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="aspect-[4/5] animate-pulse rounded-card bg-mist" />
          ))}
        </div>
      </div>
    </div>
  );
}
