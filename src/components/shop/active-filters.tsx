import Link from "next/link";
import { X } from "lucide-react";
import { shopHref, type ShopQuery } from "@/lib/validations/shop-query";

/**
 * The filters that are on, each as a chip that removes itself: "Ilam Estate ×".
 * Each chip is a link to the same URL minus that one filter (and back to page 1).
 */
export function ActiveFilters({ query }: { query: ShopQuery }) {
  const chips: Array<{ label: string; href: string }> = [];
  for (const b of query.brands) {
    chips.push({ label: b, href: shopHref(query, { brands: query.brands.filter((x) => x !== b), page: 1 }) });
  }
  if (query.min !== undefined || query.max !== undefined) {
    const label =
      query.min !== undefined && query.max !== undefined
        ? `NPR ${query.min.toLocaleString("en-IN")} to ${query.max.toLocaleString("en-IN")}`
        : query.min !== undefined
          ? `From NPR ${query.min.toLocaleString("en-IN")}`
          : `Up to NPR ${query.max!.toLocaleString("en-IN")}`;
    chips.push({ label, href: shopHref(query, { min: undefined, max: undefined, page: 1 }) });
  }
  if (query.rating) chips.push({ label: `${query.rating}★ and up`, href: shopHref(query, { rating: undefined, page: 1 }) });
  if (chips.length === 0) return null;

  return (
    <ul className="flex flex-wrap gap-2" aria-label="Active filters">
      {chips.map((c) => (
        <li key={c.label}>
          <Link
            href={c.href}
            className="inline-flex h-8 items-center gap-1.5 rounded-pill bg-mist pr-2.5 pl-3 text-sm font-medium text-ink hover:bg-line"
          >
            {c.label}
            <X size={14} aria-hidden="true" />
            <span className="sr-only">(remove filter)</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
