import { describe, expect, it } from "vitest";
import { productOrderBy, productWhere } from "@/lib/repositories/shop-filters";
import { activeFilterCount, parseShopQuery, shopHref } from "@/lib/validations/shop-query";

describe("parseShopQuery", () => {
  it("gives safe defaults for an empty URL", () => {
    expect(parseShopQuery({})).toEqual({
      q: "",
      category: undefined,
      brands: [],
      min: undefined,
      max: undefined,
      rating: undefined,
      sort: "featured",
      page: 1,
    });
  });

  it("reads every filter", () => {
    const q = parseShopQuery({
      q: "  tea ",
      category: "tea-and-coffee",
      brand: ["Ilam Estate", "Kanchan Tea"],
      min: "500",
      max: "2000",
      rating: "4",
      sort: "price-asc",
      page: "2",
    });
    expect(q).toMatchObject({ q: "tea", category: "tea-and-coffee", brands: ["Ilam Estate", "Kanchan Tea"], min: 500, max: 2000, rating: 4, sort: "price-asc", page: 2 });
  });

  it("ignores bad values instead of crashing", () => {
    const q = parseShopQuery({ page: "banana", sort: "cheapest", rating: "9", min: "-5", category: "<script>" });
    expect(q).toMatchObject({ page: 1, sort: "featured", rating: undefined, min: undefined, category: undefined });
  });

  it("treats empty boxes as no filter, not as zero", () => {
    expect(parseShopQuery({ min: "", max: " ", rating: "" })).toMatchObject({ min: undefined, max: undefined, rating: undefined });
  });

  it("swaps a minimum that is above the maximum", () => {
    expect(parseShopQuery({ min: "3000", max: "1000" })).toMatchObject({ min: 1000, max: 3000 });
  });

  it("sorts and de-duplicates brands so the same filters make the same URL", () => {
    expect(parseShopQuery({ brand: ["B", "A", "B", ""] }).brands).toEqual(["A", "B"]);
  });

  it("takes the first value when a single-value param is repeated", () => {
    expect(parseShopQuery({ page: ["3", "7"] }).page).toBe(3);
  });
});

describe("shopHref", () => {
  const base = parseShopQuery({ category: "handicrafts", brand: "Patan Metalworks", sort: "newest", page: "2" });

  it("leaves defaults out of the URL", () => {
    expect(shopHref(parseShopQuery({}))).toBe("/shop");
    expect(shopHref(parseShopQuery({ sort: "featured", page: "1" }))).toBe("/shop");
  });

  it("keeps the other filters when one changes", () => {
    expect(shopHref(base, { page: 3 })).toBe("/shop?category=handicrafts&brand=Patan+Metalworks&sort=newest&page=3");
  });

  it("round-trips: parsing a built URL gives the same query", () => {
    const full = parseShopQuery({ q: "bowl", brand: ["A", "B"], min: "100", max: "900", rating: "3", sort: "rating", page: "4" });
    const params = new URLSearchParams(shopHref(full).split("?")[1]);
    const raw = Object.fromEntries([...new Set(params.keys())].map((k) => [k, params.getAll(k)]));
    expect(parseShopQuery(raw)).toEqual(full);
  });
});

describe("activeFilterCount", () => {
  it("counts brands, the price range and rating", () => {
    expect(activeFilterCount(parseShopQuery({ brand: ["A", "B"], min: "1", rating: "4", q: "tea", sort: "newest" }))).toBe(4);
  });
});

describe("productWhere", () => {
  it("only ever lists active products", () => {
    expect(productWhere(parseShopQuery({}))).toEqual({ status: "ACTIVE" });
  });

  it("filters price in paisa on the stored lowest price", () => {
    const where = productWhere(parseShopQuery({ min: "500", max: "2000" }));
    expect(where.minPrice).toEqual({ gte: 50000, lte: 200000 });
  });

  it("combines brand, rating and category", () => {
    const where = productWhere(parseShopQuery({ category: "wellness", brand: "X", rating: "4" }));
    expect(where).toMatchObject({ category: { slug: "wellness" }, brand: { in: ["X"] }, averageRating: { gte: 4 } });
  });
});

describe("productOrderBy", () => {
  it("always ends with a unique key so pages never overlap", () => {
    for (const sort of ["featured", "newest", "price-asc", "price-desc", "rating", "popular"] as const) {
      expect(productOrderBy(sort).at(-1)).toEqual({ id: "asc" });
    }
  });

  it("sorts by the stored lowest price", () => {
    expect(productOrderBy("price-desc")[0]).toEqual({ minPrice: "desc" });
  });
});
