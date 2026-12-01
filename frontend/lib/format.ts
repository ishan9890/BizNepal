const lakhGrouping = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** Formats a number as Nepalese rupees with lakh/crore grouping, e.g. NPR 4,82,000. */
export function formatNPR(amount: number): string {
  return `NPR ${lakhGrouping.format(amount)}`;
}