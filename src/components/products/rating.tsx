import { Star } from "lucide-react";

export function Rating({ value, count, size = 14 }: { value: number; count: number; size?: number }) {
  if (count === 0) return null;
  return (
    <p className="flex items-center gap-1 text-sm text-stone">
      <Star size={size} className="fill-marigold text-marigold" aria-hidden="true" />
      <span className="font-semibold text-ink">{value.toFixed(1)}</span>
      <span>
        ({count} {count === 1 ? "review" : "reviews"})
      </span>
      <span className="sr-only">Rated {value.toFixed(1)} out of 5</span>
    </p>
  );
}
