import { CategoryShelf } from "@/components/home/category-shelf";
import { Hero } from "@/components/home/hero";
import { Promises } from "@/components/home/promises";
import { ProductGrid } from "@/components/products/product-card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCategories, getFeaturedProducts, getNewArrivals } from "@/lib/repositories/catalogue";

/**
 * Home page. A Server Component: it runs on the server, reads the database through
 * the cached catalogue repository, and sends finished HTML. No loading spinners,
 * and no database code ever reaches the browser.
 */
export default async function HomePage() {
  const [featured, newest, categories] = await Promise.all([getFeaturedProducts(11), getNewArrivals(16), getCategories()]);
  // Show only products that are not already on the page above, so nothing repeats.
  const shown = new Set(featured.map((p) => p.slug));
  const arrivals = newest.filter((p) => !shown.has(p.slug)).slice(0, 4);

  return (
    <>
      {/* The first three go in the hero; the grid shows the next eight, so nothing repeats. */}
      <Hero picks={featured.slice(0, 3)} />

      <Container className="flex flex-col gap-16 py-14 lg:gap-20 lg:py-20">
        <section aria-labelledby="categories-heading">
          <h2 id="categories-heading" className="sr-only">
            Shop by category
          </h2>
          <CategoryShelf categories={categories} />
        </section>

        <section aria-labelledby="featured-heading" className="flex flex-col gap-8">
          <div id="featured-heading">
            <SectionHeading title="Customer favourites" href="/shop" linkLabel="See all products">
              The things people come back for.
            </SectionHeading>
          </div>
          <ProductGrid products={featured.slice(3)} />
        </section>

        <Promises />

        <section aria-labelledby="new-heading" className="flex flex-col gap-8">
          <div id="new-heading">
            <SectionHeading title="Just arrived" />
          </div>
          <ProductGrid products={arrivals} />
        </section>
      </Container>
    </>
  );
}
