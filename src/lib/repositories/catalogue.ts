import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { clampPage, pageCount } from "@/lib/utils/pagination";
import { PAGE_SIZE, type ShopQuery } from "@/lib/validations/shop-query";
import { cardInclude, toCardData } from "./card-data";
import { productOrderBy, productWhere } from "./shop-filters";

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
 * One page of the shop: filters, sort and pagination all run in PostgreSQL.
 * count() and findMany() share the same "where", so "Showing 13–24 of 34" always
 * matches the products listed. The query object is the cache key: the same filters
 * hit the cache, different filters get their own entry.
 */
export async function searchProducts(query: ShopQuery) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogue");
  const where = productWhere(query);
  const total = await prisma.product.count({ where });
  const page = clampPage(query.page, total, PAGE_SIZE);
  const rows = await prisma.product.findMany({
    where,
    include: cardInclude,
    orderBy: productOrderBy(query.sort),
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });
  return { products: rows.map(toCardData), total, page, pageCount: pageCount(total, PAGE_SIZE) };
}

/**
 * Brands to offer as filters, with how many products each has. Scoped to the current
 * category and search, so a shopper in Tea never sees a brand that only makes shawls.
 */
export async function getBrandFacets(query: Pick<ShopQuery, "q" | "category">) {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalogue");
  const rows = await prisma.product.groupBy({
    by: ["brand"],
    where: productWhere({ ...query, brands: [] }),
    _count: { _all: true },
    orderBy: { brand: "asc" },
  });
  return rows.map((r) => ({ name: r.brand, count: r._count._all }));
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
