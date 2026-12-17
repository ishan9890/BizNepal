import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { cardInclude, toCardData } from "./card-data";

export type { ProductCardData } from "./card-data";

/**
 * CATALOGUE REPOSITORY: every database read for the storefront lives here.
 *
 * Pages never call Prisma directly. They call these functions, which return small,
 * plain objects (DTOs, "data transfer objects") with only what the UI needs.
 *
 * "use cache": the result is remembered on the server, so 1,000 visitors to the
 * home page cause ONE database query, not 1,000. cacheLife("minutes") refreshes it
 * every few minutes; cacheTag("catalogue") lets the admin panel (Lesson 10) clear it
 * immediately after a product changes.
 */

/** Featured products first, topped up with best-sellers so the grid is always full. */
export async function getFeaturedProducts(limit = 8) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogue");
  const rows = await prisma.product.findMany({
    where: { status: "ACTIVE" },
    include: cardInclude,
    orderBy: [{ isFeatured: "desc" }, { soldCount: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
  return rows.map(toCardData);
}

export async function getNewArrivals(limit = 4) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogue");
  const rows = await prisma.product.findMany({
    where: { status: "ACTIVE" },
    include: cardInclude,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.map(toCardData);
}

export async function getCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalogue");
  const rows = await prisma.category.findMany({
    where: { parentId: null },
    orderBy: { position: "asc" },
    include: { _count: { select: { products: { where: { status: "ACTIVE" } } } } },
  });
  return rows.map((c) => ({
    slug: c.slug,
    name: c.name,
    description: c.description ?? "",
    productCount: c._count.products,
  }));
}

/**
 * The simple shop listing for Lesson 4: optional category and search text.
 * Lesson 5 adds price/brand/rating filters, sorting and pagination.
 */
export async function listProducts({ category, q }: { category?: string; q?: string }) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogue");
  const search = q?.trim().slice(0, 80);
  const rows = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      ...(category ? { category: { slug: category } } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { brand: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: cardInclude,
    orderBy: [{ isFeatured: "desc" }, { soldCount: "desc" }, { name: "asc" }],
    take: 60,
  });
  return rows.map(toCardData);
}

/** One product with everything its page shows. Draft and archived products return null. */
export async function getProductBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogue", `product:${slug}`);
  const p = await prisma.product.findUnique({
    where: { slug },
    include: {
      ...cardInclude,
      images: { orderBy: { position: "asc" } },
      reviews: {
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: { id: true, rating: true, title: true, body: true, createdAt: true, user: { select: { name: true } } },
      },
    },
  });
  if (!p || p.status !== "ACTIVE") return null;
  return {
    card: toCardData(p),
    description: p.description,
    images: p.images.map((i) => ({ url: i.url, alt: i.alt })),
    variants: p.variants.map((v) => ({
      sku: v.sku,
      name: v.name,
      price: v.price,
      salePrice: v.salePrice,
      available: Math.max(0, (v.inventory?.quantity ?? 0) - (v.inventory?.reserved ?? 0)),
    })),
    reviews: p.reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      title: r.title,
      body: r.body,
      date: r.createdAt.toISOString(),
      // Only the first name and last initial: never show customers' full names publicly.
      author: r.user.name.split(" ").map((part, i) => (i === 0 ? part : `${part[0]}.`)).join(" "),
    })),
  };
}
