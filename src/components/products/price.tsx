import { formatNPR } from "@/lib/utils/money";
import { cn } from "@/lib/utils/cn";

/** Price with an optional crossed-out normal price. Screen readers hear "was" and "now". */
export function Price({ price, compareAt, from = false, size = "md" }: { price: number; compareAt?: number | null; from?: boolean; size?: "md" | "lg" }) {
  const onSale = compareAt != null && compareAt > price;
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2 font-heading", size === "lg" ? "text-3xl" : "text-[1.05rem]")}>
      {from && <span className="font-sans text-xs font-normal text-stone">from</span>}
      <span className={cn("font-bold tracking-[-0.01em]", onSale ? "text-dhaka" : "text-ink")}>
        {onSale && <span className="sr-only">Now </span>}
        {formatNPR(price)}
      </span>
      {onSale && (
        <s className={cn("font-sans font-normal text-stone", size === "lg" ? "text-lg" : "text-sm")}>
          <span className="sr-only">Was </span>
          {formatNPR(compareAt)}
        </s>
      )}
    </p>
  );
}

/** "Save 12%": rounded down, so we never promise more than the real discount. */
export function discountPercent(price: number, compareAt: number | null) {
  if (!compareAt || compareAt <= price) return 0;
  return Math.floor(((compareAt - price) / compareAt) * 100);
}
