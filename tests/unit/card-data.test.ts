import { describe, expect, it } from "vitest";
import { toCardData } from "@/lib/repositories/card-data";
import { discountPercent } from "@/components/products/price";

// A tiny fake database row: only the fields toCardData reads.
function row(variants: Array<{ price: number; salePrice?: number | null; quantity?: number; reserved?: number }>) {
  return {
    slug: "test-tea",
    name: "Test Tea",
    brand: "Ilam Estate",
    averageRating: 4.5,
    reviewCount: 2,
    category: { slug: "tea-coffee", name: "Tea & Coffee" },
    images: [],
    variants: variants.map((v) => ({
      price: v.price,
      salePrice: v.salePrice ?? null,
      inventory: { quantity: v.quantity ?? 10, reserved: v.reserved ?? 0, lowStockThreshold: 5 },
    })),
  } as unknown as Parameters<typeof toCardData>[0];
}

describe("toCardData", () => {
  it("shows the cheapest price the customer actually pays", () => {
    const card = toCardData(row([{ price: 50000 }, { price: 90000, salePrice: 40000 }]));
    expect(card.price).toBe(40000);
    expect(card.compareAt).toBe(90000);
    expect(card.variantCount).toBe(2);
  });

  it("has no crossed-out price when nothing is on sale", () => {
    expect(toCardData(row([{ price: 50000 }])).compareAt).toBeNull();
  });

  it("counts reserved units as not available", () => {
    const card = toCardData(row([{ price: 100, quantity: 6, reserved: 2 }, { price: 200, quantity: 1, reserved: 5 }]));
    expect(card.stock).toBe(4); // 6 - 2, and the second variant never goes below 0
    expect(card.lowStock).toBe(true);
  });

  it("is sold out, not low stock, at zero", () => {
    const card = toCardData(row([{ price: 100, quantity: 0 }]));
    expect(card.stock).toBe(0);
    expect(card.lowStock).toBe(false);
  });
});

describe("discountPercent", () => {
  it("rounds down so we never promise more than the real saving", () => {
    expect(discountPercent(1090000, 1250000)).toBe(12); // 12.8% shows as 12%
  });
  it("is 0 when there is no sale", () => {
    expect(discountPercent(500, null)).toBe(0);
    expect(discountPercent(500, 500)).toBe(0);
    expect(discountPercent(600, 500)).toBe(0);
  });
});
