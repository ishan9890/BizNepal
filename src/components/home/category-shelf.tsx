import { Coffee, CookingPot, Flower2, type LucideIcon, Shirt, Sparkles, Wheat } from "lucide-react";
import Link from "next/link";

const ICONS: Record<string, LucideIcon> = {
  "tea-and-coffee": Coffee,
  handicrafts: Sparkles,
  clothing: Shirt,
  "home-and-kitchen": CookingPot,
  "spices-and-food": Wheat,
  wellness: Flower2,
};

type Category = { slug: string; name: string; productCount: number };

/** One row of categories: scrolls sideways on phones, a 6-column grid on large screens. */
export function CategoryShelf({ categories }: { categories: Category[] }) {
  return (
    <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0">
      {categories.map((c) => {
        const Icon = ICONS[c.slug] ?? Sparkles;
        return (
          <li key={c.slug} className="w-40 shrink-0 snap-start lg:w-auto">
            <Link
              href={`/shop?category=${c.slug}`}
              className="group flex h-full flex-col justify-between gap-6 rounded-card border border-line bg-white p-4 transition-colors hover:border-forest"
            >
              <Icon size={26} strokeWidth={1.5} className="text-forest" aria-hidden="true" />
              <span>
                <span className="block font-heading text-base leading-tight font-bold text-forest group-hover:underline">{c.name}</span>
                <span className="mt-1 block text-xs text-stone">{c.productCount} products</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
