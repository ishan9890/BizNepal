import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { ProductCardData } from "@/lib/repositories/catalogue";
import { cn } from "@/lib/utils/cn";
import { discountPercent, Price } from "./price";
import { ProductArt } from "./product-art";
import { Rating } from "./rating";

/**
 * The product card. The whole card is one link (one tab stop for keyboard users),
 * with the product name as the link text so screen readers announce it clearly.
 */
export function ProductCard({ product, priority }: { product: ProductCardData; priority?: boolean }) {
  const off = discountPercent(product.price, product.compareAt);
  const soldOut = product.stock === 0;

  return (
    <article className="group relative flex flex-col">
      <div className="relative">
        <ProductArt
          name={product.name}
          categorySlug={product.categorySlug}
          image={product.image}
          priority={priority}
          className="aspect-[4/5] rounded-card transition-transform duration-300 group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {soldOut ? <Badge tone="muted">Sold out</Badge> : off > 0 && <Badge tone="sale">Save {off}%</Badge>}
          {product.lowStock && <Badge tone="warning">Only {product.stock} left</Badge>}
        </div>
      </div>

      <div className="mt-3 flex flex-1 flex-col gap-1">
        <p className="text-xs text-stone">{product.brand}</p>
        <h3 className="font-sans text-[0.95rem] leading-snug font-semibold text-ink">
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-has-[:focus-visible]:underline">
            {product.name}
          </Link>
        </h3>
        <Rating value={product.rating} count={product.reviewCount} size={12} />
        <div className="mt-auto pt-1">
          <Price price={product.price} compareAt={product.compareAt} from={product.variantCount > 1} />
        </div>
      </div>
      {/* Keyboard focus ring around the whole card */}
      <span aria-hidden="true" className="pointer-events-none absolute -inset-2 rounded-[16px] ring-forest group-has-[:focus-visible]:ring-2" />
    </article>
  );
}

export function ProductGrid({
  products,
  priorityCount = 0,
  className,
}: {
  products: ProductCardData[];
  priorityCount?: number;
  className?: string;
}) {
  return (
    <ul className={cn("grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4", className)}>
      {products.map((p, i) => (
        <li key={p.slug}>
          <ProductCard product={p} priority={i < priorityCount} />
        </li>
      ))}
    </ul>
  );
}
