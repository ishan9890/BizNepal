/**
 * PAGINATION MATHS, kept pure so it is easy to test.
 *
 * Offset pagination: page 3 with 12 per page means "skip 24 rows, take 12".
 * It is simple and lets shoppers jump to any page, which suits a catalogue of
 * hundreds of products. (Feeds with millions of rows use cursor pagination instead.)
 */

export function pageCount(total: number, pageSize: number) {
  return Math.max(1, Math.ceil(total / pageSize));
}

/** Keeps a requested page inside 1..last, so "?page=99" shows the last page instead of nothing. */
export function clampPage(page: number, total: number, pageSize: number) {
  return Math.min(Math.max(1, Math.floor(page) || 1), pageCount(total, pageSize));
}

/** "Showing 13–24 of 34": the first and last item numbers on a page. */
export function pageRange(page: number, total: number, pageSize: number) {
  if (total === 0) return { from: 0, to: 0 };
  const from = (page - 1) * pageSize + 1;
  return { from, to: Math.min(total, page * pageSize) };
}

/**
 * Which page numbers to show: always the first and last, plus the pages around the
 * current one, with "gap" where pages are skipped. For page 6 of 12:
 *   [1, "gap", 5, 6, 7, "gap", 12]
 * A gap never hides a single page (1, gap, 3 would be silly), so that page is shown instead.
 */
export function pageWindow(current: number, last: number, around = 1): Array<number | "gap"> {
  const pages = new Set<number>([1, last]);
  for (let p = current - around; p <= current + around; p++) if (p >= 1 && p <= last) pages.add(p);
  const sorted = [...pages].sort((a, b) => a - b);

  const out: Array<number | "gap"> = [];
  for (const [i, p] of sorted.entries()) {
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev === 2) out.push(prev + 1);
    else if (prev !== undefined && p - prev > 2) out.push("gap");
    out.push(p);
  }
  return out;
}
