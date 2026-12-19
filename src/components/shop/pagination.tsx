import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { pageWindow } from "@/lib/utils/pagination";
import { shopHref, type ShopQuery } from "@/lib/validations/shop-query";

/**
 * Page links: Previous, 1 … 5 6 7 … 12, Next. Real links, not buttons, so each page has
 * its own URL (search engines can follow them, shoppers can share page 3).
 * aria-current="page" tells screen readers which page they are on.
 */
export function Pagination({ query, page, pageCount }: { query: ShopQuery; page: number; pageCount: number }) {
  if (pageCount <= 1) return null;
  const item = "inline-flex h-10 min-w-10 items-center justify-center rounded-control px-3 text-[0.95rem] font-semibold";

  return (
    <nav aria-label="Pagination" className="flex justify-center">
      <ul className="flex flex-wrap items-center gap-1.5">
        <li>
          {page > 1 ? (
            <Link href={shopHref(query, { page: page - 1 })} rel="prev" className={cn(item, "gap-1 text-forest hover:bg-mist")}>
              <ChevronLeft size={18} aria-hidden="true" />
              Previous
            </Link>
          ) : (
            <span className={cn(item, "gap-1 text-stone/60")} aria-disabled="true">
              <ChevronLeft size={18} aria-hidden="true" />
              Previous
            </span>
          )}
        </li>

        {pageWindow(page, pageCount).map((p, i) =>
          p === "gap" ? (
            <li key={`gap-${i}`} className="px-1 text-stone" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={p} className="hidden sm:block">
              <Link
                href={shopHref(query, { page: p })}
                aria-label={`Page ${p}`}
                aria-current={p === page ? "page" : undefined}
                className={cn(item, p === page ? "bg-forest text-white" : "text-ink hover:bg-mist")}
              >
                {p}
              </Link>
            </li>
          ),
        )}
        {/* Phones get "Page 2 of 5" instead of the row of numbers. */}
        <li className="px-2 text-sm text-stone sm:hidden">
          Page {page} of {pageCount}
        </li>

        <li>
          {page < pageCount ? (
            <Link href={shopHref(query, { page: page + 1 })} rel="next" className={cn(item, "gap-1 text-forest hover:bg-mist")}>
              Next
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          ) : (
            <span className={cn(item, "gap-1 text-stone/60")} aria-disabled="true">
              Next
              <ChevronRight size={18} aria-hidden="true" />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
