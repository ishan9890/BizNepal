import { describe, expect, it } from "vitest";
import { clampPage, pageCount, pageRange, pageWindow } from "@/lib/utils/pagination";
import { lowestPrice } from "@/lib/utils/money";

describe("pageCount and clampPage", () => {
  it("rounds up and never goes below one page", () => {
    expect(pageCount(34, 12)).toBe(3);
    expect(pageCount(36, 12)).toBe(3);
    expect(pageCount(0, 12)).toBe(1);
  });

  it("keeps a requested page inside the real pages", () => {
    expect(clampPage(99, 34, 12)).toBe(3);
    expect(clampPage(0, 34, 12)).toBe(1);
    expect(clampPage(2, 34, 12)).toBe(2);
  });
});

describe("pageRange", () => {
  it("gives the first and last item numbers on a page", () => {
    expect(pageRange(1, 34, 12)).toEqual({ from: 1, to: 12 });
    expect(pageRange(3, 34, 12)).toEqual({ from: 25, to: 34 });
    expect(pageRange(1, 0, 12)).toEqual({ from: 0, to: 0 });
  });
});

describe("pageWindow", () => {
  it("shows every page when there are few", () => {
    expect(pageWindow(2, 3)).toEqual([1, 2, 3]);
  });

  it("puts gaps around the current page", () => {
    expect(pageWindow(6, 12)).toEqual([1, "gap", 5, 6, 7, "gap", 12]);
  });

  it("never hides a single page behind a gap", () => {
    expect(pageWindow(4, 12)).toEqual([1, 2, 3, 4, 5, "gap", 12]);
  });

  it("works at both ends", () => {
    expect(pageWindow(1, 12)).toEqual([1, 2, "gap", 12]);
    expect(pageWindow(12, 12)).toEqual([1, "gap", 11, 12]);
    expect(pageWindow(1, 1)).toEqual([1]);
  });
});

describe("lowestPrice", () => {
  it("uses the sale price when there is one", () => {
    expect(lowestPrice([{ price: 50000, salePrice: null }, { price: 90000, salePrice: 40000 }])).toBe(40000);
    expect(lowestPrice([])).toBe(0);
  });
});
