import type { Prisma } from "@/generated/prisma/client";

/**
 * CARD DATA: turns a product row from the database into the small object a product
 * card shows. It is a "pure" function (no database, no network), which is why it
 * lives in its own file: a unit test can call it with a fake row in milliseconds.
 */

export type ProductCardData = {
  slug: string;
  name: string;
  brand: string;
  categorySlug: string;
  categoryName: string;
  price: number; // paisa: the lowest price the customer pays today
  compareAt: number | null; // paisa: the normal price, when that cheapest variant is on sale
  variantCount: number;
  stock: number; // units available across all variants
  lowStock: boolean;
  rating: number;
  reviewCount: number;
  image: { url: string; alt: string } | null;
};

export const cardInclude = {
  category: { select: { slug: true, name: true } },
  images: { orderBy: { position: "asc" }, take: 1 },
  variants: { where: { isActive: true }, include: { inventory: true }, orderBy: { position: "asc" } },
} satisfies Prisma.ProductInclude;

type ProductWithCardData = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

/** Turns a database row into the small object a product card needs. Exported for tests. */
export function toCardData(p: ProductWithCardData): ProductCardData {
  const effective = (v: { price: number; salePrice: number | null }) => v.salePrice ?? v.price;
  const cheapest = [...p.variants].sort((a, b) => effective(a) - effective(b))[0];
  const available = (v: (typeof p.variants)[number]) =>
    Math.max(0, (v.inventory?.quantity ?? 0) - (v.inventory?.reserved ?? 0));
  const stock = p.variants.reduce((sum, v) => sum + available(v), 0);
  const threshold = Math.max(...p.variants.map((v) => v.inventory?.lowStockThreshold ?? 5), 0);

  return {
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    categorySlug: p.category.slug,
    categoryName: p.category.name,
    price: cheapest ? effective(cheapest) : 0,
    compareAt: cheapest?.salePrice ? cheapest.price : null,
    variantCount: p.variants.length,
    stock,
    lowStock: stock > 0 && stock <= threshold,
    rating: p.averageRating,
    reviewCount: p.reviewCount,
    image: p.images[0] ? { url: p.images[0].url, alt: p.images[0].alt } : null,
  };
}

