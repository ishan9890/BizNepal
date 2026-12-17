import { ChevronRight, PackageCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { discountPercent, Price } from "@/components/products/price";
import { ProductArt } from "@/components/products/product-art";
import { Rating } from "@/components/products/rating";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { getProductBySlug } from "@/lib/repositories/catalogue";
import { formatNPR } from "@/lib/utils/money";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return product ? { title: product.card.name, description: product.description.slice(0, 155) } : { title: "Product not found" };
}

/**
 * Product details. Lesson 4 shows the information and design; Lesson 5 adds the
 * variant picker, and Lesson 6 the "Add to cart" button.
 */
export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Container className="py-8 lg:py-12">
      <Suspense fallback={<div className="aspect-[4/5] max-w-xl animate-pulse rounded-card bg-mist" />}>
        <ProductDetails params={params} />
      </Suspense>
    </Container>
  );
}

async function ProductDetails({ params }: Pick<PageProps<"/products/[slug]">, "params">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const { card } = product;
  const off = discountPercent(card.price, card.compareAt);

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-stone">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/shop" className="hover:text-forest hover:underline">Shop</Link></li>
          <li aria-hidden="true"><ChevronRight size={14} /></li>
          <li><Link href={`/shop?category=${card.categorySlug}`} className="hover:text-forest hover:underline">{card.categoryName}</Link></li>
          <li aria-hidden="true"><ChevronRight size={14} /></li>
          <li aria-current="page" className="truncate text-ink">{card.name}</li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <ProductArt
          name={card.name}
          categorySlug={card.categorySlug}
          image={product.images[0] ?? null}
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="aspect-[4/5] rounded-card lg:sticky lg:top-6 lg:self-start"
        />

        <div className="flex flex-col gap-6">
          <div>
            <p className="text-sm text-stone">{card.brand}</p>
            <h1 className="mt-1 text-3xl leading-tight font-extrabold tracking-[-0.03em] sm:text-4xl">{card.name}</h1>
            <div className="mt-3"><Rating value={card.rating} count={card.reviewCount} /></div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Price price={card.price} compareAt={card.compareAt} from={product.variants.length > 1} size="lg" />
            {off > 0 && <Badge tone="sale">Save {off}%</Badge>}
          </div>

          <div>
            <h2 className="font-sans text-sm font-semibold text-ink">Options</h2>
            <ul className="mt-3 divide-y divide-line rounded-card border border-line bg-white">
              {product.variants.map((v) => (
                <li key={v.sku} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <span className="font-medium text-ink">{v.name}</span>
                  <span className="flex items-center gap-3">
                    {v.available === 0 ? (
                      <span className="text-stone">Sold out</span>
                    ) : v.available <= 5 ? (
                      <span className="text-dhaka">Only {v.available} left</span>
                    ) : null}
                    <span className="font-semibold">
                      {v.salePrice ? <><s className="mr-2 font-normal text-stone">{formatNPR(v.price)}</s><span className="text-dhaka">{formatNPR(v.salePrice)}</span></> : formatNPR(v.price)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-stone">Adding to your cart arrives in Lesson 6.</p>
          </div>

          <ul className="flex flex-col gap-3 border-y border-line py-5 text-sm">
            <li className="flex gap-3"><Truck size={20} strokeWidth={1.5} className="shrink-0 text-forest" aria-hidden="true" />Delivery in 2 to 3 days inside the Kathmandu valley, 4 to 7 days elsewhere.</li>
            <li className="flex gap-3"><PackageCheck size={20} strokeWidth={1.5} className="shrink-0 text-forest" aria-hidden="true" />Unused items can be returned within 7 days.</li>
          </ul>

          <div>
            <h2 className="text-xl font-bold">About this product</h2>
            <p className="mt-3 max-w-[62ch] leading-relaxed text-ink">{product.description}</p>
          </div>

          <section aria-labelledby="reviews-heading">
            <h2 id="reviews-heading" className="text-xl font-bold">Reviews</h2>
            {product.reviews.length === 0 ? (
              <p className="mt-3 text-stone">No reviews yet. Customers who buy this product can review it after delivery.</p>
            ) : (
              <ul className="mt-4 flex flex-col gap-5">
                {product.reviews.map((r) => (
                  <li key={r.id} className="border-b border-line pb-5 last:border-0">
                    <p className="text-sm font-semibold text-marigold" aria-label={`${r.rating} out of 5 stars`}>
                      {"★".repeat(r.rating)}<span className="text-line">{"★".repeat(5 - r.rating)}</span>
                    </p>
                    {r.title && <h3 className="mt-1 font-sans text-base font-semibold text-ink">{r.title}</h3>}
                    <p className="mt-1 text-ink">{r.body}</p>
                    <p className="mt-2 text-xs text-stone">{r.author}, verified buyer</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
