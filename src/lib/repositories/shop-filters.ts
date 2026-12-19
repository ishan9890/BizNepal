import type { Prisma } from "@/generated/prisma/client";
import { rupeesToPaisa } from "@/lib/utils/money";
import type { ShopQuery, Sort } from "@/lib/validations/shop-query";

/**
 * SHOP FILTERS: turns a ShopQuery into the Prisma "where" and "orderBy" objects.
 * Pure (no database call), so unit tests can check exactly which query we send.
 *
 * All filtering and sorting happens INSIDE PostgreSQL. Fetching every product and
 * filtering in JavaScript works for 34 products but not for 34,000.
 */

export function productWhere(query: Pick<ShopQuery, "q" | "category" | "brands" | "min" | "max" | "rating">) {
  const where: Prisma.ProductWhereInput = { status: "ACTIVE" }; // drafts and archived never show
  if (query.category) where.category = { slug: query.category };
  if (query.brands.length) where.brand = { in: query.brands };
  if (query.rating) where.averageRating = { gte: query.rating };
  if (query.min !== undefined || query.max !== undefined) {
    where.minPrice = {
      ...(query.min !== undefined ? { gte: rupeesToPaisa(query.min) } : {}),
      ...(query.max !== undefined ? { lte: rupeesToPaisa(query.max) } : {}),
    };
  }
  if (query.q) {
    where.OR = [
      { name: { contains: query.q, mode: "insensitive" } },
      { brand: { contains: query.q, mode: "insensitive" } },
      { description: { contains: query.q, mode: "insensitive" } },
    ];
  }
  return where;
}

/**
 * Every sort ends with name, then id. Without a unique last key, two products with the
 * same price could swap places between requests, and a shopper paging through would see
 * one product twice and miss another. The id makes the order total and stable.
 */
const TIEBREAK: Prisma.ProductOrderByWithRelationInput[] = [{ name: "asc" }, { id: "asc" }];

export function productOrderBy(sort: Sort): Prisma.ProductOrderByWithRelationInput[] {
  const lead: Record<Sort, Prisma.ProductOrderByWithRelationInput[]> = {
    featured: [{ isFeatured: "desc" }, { soldCount: "desc" }],
    newest: [{ createdAt: "desc" }],
    "price-asc": [{ minPrice: "asc" }],
    "price-desc": [{ minPrice: "desc" }],
    rating: [{ averageRating: "desc" }, { reviewCount: "desc" }],
    popular: [{ soldCount: "desc" }],
  };
  return [...lead[sort], ...TIEBREAK];
}
