import { z } from "zod";

/**
 * SHOP QUERY: the shop's filters live in the URL, e.g.
 *   /shop?category=tea-and-coffee&brand=Ilam+Estate&min=500&max=2000&rating=4&sort=price-asc&page=2
 *
 * Anyone can type anything into a URL, so we never trust it. This file turns the raw
 * search params into a clean, typed ShopQuery. Bad values don't crash the page: they
 * fall back to the default ("?page=banana" becomes page 1). It is pure (no database),
 * so unit tests can check every rule in milliseconds.
 */

export const SORTS = {
  featured: "Featured",
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  rating: "Top rated",
  popular: "Best selling",
} as const;
export type Sort = keyof typeof SORTS;
export const SORT_KEYS = Object.keys(SORTS) as Sort[];

/** Ratings a shopper can pick: "4 stars and up" and so on. */
export const RATING_OPTIONS = [4, 3, 2] as const;

export const PAGE_SIZE = 12;
const MAX_PRICE_RUPEES = 10_000_000; // far above anything we sell; stops silly numbers

export type ShopQuery = {
  q: string;
  category?: string;
  brands: string[]; // sorted, so the same filters always make the same URL (and cache key)
  min?: number; // rupees, as the shopper types them
  max?: number;
  rating?: number; // minimum average rating, 1 to 5
  sort: Sort;
  page: number; // 1-based
};

type RawParams = Record<string, string | string[] | undefined>;

/** The first value of a param that may appear once, many times, or not at all. */
function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
function all(value: string | string[] | undefined) {
  return value === undefined ? [] : Array.isArray(value) ? value : [value];
}

// .catch(undefined) means "if this value is invalid, act as if it wasn't there".
const slug = z.string().trim().regex(/^[a-z0-9-]{1,60}$/).optional().catch(undefined);
const rupees = z.coerce.number().int().min(0).max(MAX_PRICE_RUPEES).optional().catch(undefined);
const rating = z.coerce.number().int().min(1).max(5).optional().catch(undefined);
const sort = z.enum(SORT_KEYS as [Sort, ...Sort[]]).catch("featured");
const page = z.coerce.number().int().min(1).max(10_000).catch(1);

export function parseShopQuery(params: RawParams): ShopQuery {
  const brands = [
    ...new Set(
      all(params.brand)
        .map((b) => b.trim().slice(0, 60))
        .filter(Boolean),
    ),
  ]
    .slice(0, 20)
    .sort();

  // An empty box submits "min=" : treat it as "no minimum", not as 0.
  const blankToUndefined = (v: string | undefined) => (v === undefined || v.trim() === "" ? undefined : v);
  let min = rupees.parse(blankToUndefined(first(params.min)));
  let max = rupees.parse(blankToUndefined(first(params.max)));
  if (min !== undefined && max !== undefined && min > max) [min, max] = [max, min]; // forgive swapped boxes

  return {
    q: (first(params.q) ?? "").trim().slice(0, 80),
    category: slug.parse(blankToUndefined(first(params.category))),
    brands,
    min,
    max,
    rating: rating.parse(blankToUndefined(first(params.rating))),
    sort: sort.parse(first(params.sort)),
    page: page.parse(first(params.page)),
  };
}

/** How many filters (not search or sort) are on: shown on the mobile "Filters" button. */
export function activeFilterCount(query: ShopQuery) {
  return query.brands.length + (query.min !== undefined || query.max !== undefined ? 1 : 0) + (query.rating ? 1 : 0);
}

/**
 * Builds a /shop link from a query plus changes. Defaults are left out so URLs stay short:
 * page 1 and "featured" never appear. Changing any filter should send the shopper back to
 * page 1 (page 3 of a smaller list may not exist), so callers pass { page: 1 } with filter changes.
 */
export function shopHref(query: ShopQuery, changes: Partial<ShopQuery> = {}) {
  const next = { ...query, ...changes };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.category) params.set("category", next.category);
  for (const b of [...next.brands].sort()) params.append("brand", b);
  if (next.min !== undefined) params.set("min", String(next.min));
  if (next.max !== undefined) params.set("max", String(next.max));
  if (next.rating) params.set("rating", String(next.rating));
  if (next.sort !== "featured") params.set("sort", next.sort);
  if (next.page > 1) params.set("page", String(next.page));
  const text = params.toString();
  return text ? `/shop?${text}` : "/shop";
}
