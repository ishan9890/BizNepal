import { describe, expect, it } from "vitest";
import { formatNPR, rupeesToPaisa } from "@/lib/utils/money";

describe("money helpers", () => {
  it("converts rupees to whole paisa without floating-point drift", () => {
    expect(rupeesToPaisa(19.99)).toBe(1999);
    expect(rupeesToPaisa(0.1 + 0.2)).toBe(30);
  });

  it("rejects negative or invalid amounts", () => {
    expect(() => rupeesToPaisa(-5)).toThrow(RangeError);
    expect(() => rupeesToPaisa(Number.NaN)).toThrow(RangeError);
  });

  it("formats paisa as Nepali rupees with lakh grouping", () => {
    expect(formatNPR(129900)).toMatch(/1,299/);
    expect(formatNPR(12345600)).toMatch(/1,23,456/);
  });
});
