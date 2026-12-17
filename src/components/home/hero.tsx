import Link from "next/link";
import { ProductArt } from "@/components/products/product-art";
import { Price } from "@/components/products/price";
import { ButtonLink } from "@/components/ui/button";
import type { ProductCardData } from "@/lib/repositories/catalogue";

/**
 * The hero leads with the products themselves: three real best-sellers from the
 * database next to a plain statement of what the shop is.
 */
export function Hero({ picks }: { picks: ProductCardData[] }) {
  const [big, ...small] = picks;
  return (
    <section className="border-b border-line bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16 lg:px-8 lg:py-20">
        <div>
          <h1 className="max-w-[16ch] text-[2.6rem] leading-[1.02] font-extrabold tracking-[-0.035em] sm:text-6xl lg:text-[4.25rem]">
            Good things from Nepali makers.
          </h1>
          <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-stone">
            Ilam tea, Palpali dhaka, Patan copper and Mustang botanicals, from small producers across the country.
            Delivered to all 77 districts.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/shop" size="lg">
              Shop all products
            </ButtonLink>
            <ButtonLink href="/shop?category=tea-and-coffee" size="lg" variant="secondary">
              Browse tea and coffee
            </ButtonLink>
          </div>
        </div>

        {big && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <HeroTile product={big} className="row-span-2" tall priority />
            {small.slice(0, 2).map((p) => (
              <HeroTile key={p.slug} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function HeroTile({ product, className = "", tall = false, priority = false }: { product: ProductCardData; className?: string; tall?: boolean; priority?: boolean }) {
  return (
    <Link href={`/products/${product.slug}`} className={`group relative block overflow-hidden rounded-card ${className}`}>
      <ProductArt
        name={product.name}
        categorySlug={product.categorySlug}
        image={product.image}
        priority={priority}
        sizes="(min-width: 1024px) 25vw, 50vw"
        className={tall ? "h-full min-h-[22rem]" : "aspect-square"}
      />
      <div className="absolute inset-x-2 bottom-2 rounded-control bg-white/95 px-3 py-2 shadow-lift backdrop-blur sm:inset-x-3 sm:bottom-3">
        <p className="truncate text-sm font-semibold text-ink group-hover:underline">{product.name}</p>
        <Price price={product.price} compareAt={product.compareAt} />
      </div>
    </Link>
  );
}
