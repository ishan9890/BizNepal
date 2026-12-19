/**
 * Money rule for the whole app: we store prices as WHOLE NUMBERS OF PAISA
 * (1 rupee = 100 paisa), never as decimals like 499.99.
 *
 * Why? Computers store decimals approximately: 0.1 + 0.2 === 0.30000000000000004.
 * With integers, 10 + 20 is always exactly 30. Khalti also expects paisa.
 */
export type Paisa = number;

export function rupeesToPaisa(rupees: number): Paisa {
  if (!Number.isFinite(rupees) || rupees < 0) throw new RangeError("Invalid amount");
  return Math.round(rupees * 100);
}

const formatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "NPR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** 129900 -> "NPR 1,299" (Nepal uses the Indian-style 1,00,000 grouping). */
export function formatNPR(paisa: Paisa): string {
  if (!Number.isInteger(paisa)) throw new RangeError("Amount must be whole paisa");
  return formatter.format(paisa / 100);
}

/** What the customer pays for one variant today: the sale price when there is one. */
export function effectivePrice(v: { price: Paisa; salePrice: Paisa | null }): Paisa {
  return v.salePrice ?? v.price;
}

/** The cheapest effective price across variants, or 0 when there are none. Stored as Product.minPrice. */
export function lowestPrice(variants: Array<{ price: Paisa; salePrice: Paisa | null }>): Paisa {
  return variants.length ? Math.min(...variants.map(effectivePrice)) : 0;
}
