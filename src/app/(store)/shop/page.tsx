import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductGrid } from "@/components/products/product-card";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { getCategories, listProducts } from "@/lib/repositories/catalogue";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "Shop" };

/**
 * /shop, /shop?category=handicrafts, /shop?q=tea
 * The URL holds the filters, so a filtered page can be bookmarked and shared.
 * Lesson 5 adds price, brand and rating filters, sorting and pagination.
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
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : undefined;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const [categories, products] = await Promise.all([getCategories(), listProducts({ category, q })]);
  const current = categories.find((c) => c.slug === category);

  const title = q ? `Results for “${q}”` : (current?.name ?? "All products");

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-stone" aria-live="polite">
          {current && !q ? `${current.description} ` : ""}
          {products.length} {products.length === 1 ? "product" : "products"}
        </p>
      </div>

      <nav aria-label="Filter by category">
        <ul className="flex flex-wrap gap-2">
          <li>
            <FilterChip href={q ? `/shop?q=${encodeURIComponent(q)}` : "/shop"} active={!category}>
              All
            </FilterChip>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <FilterChip href={`/shop?category=${c.slug}${q ? `&q=${encodeURIComponent(q)}` : ""}`} active={c.slug === category}>
                {c.name}
              </FilterChip>
            </li>
          ))}
        </ul>
      </nav>

      {products.length > 0 ? (
        <ProductGrid products={products} priorityCount={4} />
      ) : (
        <EmptyState
          icon={SearchX}
          title="No products match"
          action={<ButtonLink href="/shop" variant="secondary">See all products</ButtonLink>}
        >
          Try a shorter word, check the spelling, or look in another category.
        </EmptyState>
      )}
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
      <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-[4/5] animate-pulse rounded-card bg-mist" />
        ))}
      </div>
    </div>
  );
}
