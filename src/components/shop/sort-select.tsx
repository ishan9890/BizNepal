"use client";

import Form from "next/form";
import { SORTS, type ShopQuery } from "@/lib/validations/shop-query";

/**
 * Sort menu. It is a tiny GET form too, so it works without JavaScript (the "Sort" button
 * inside <noscript> appears only then). With JavaScript, changing the menu submits the
 * form straight away. This is the only client component on the shop page: everything
 * else renders on the server.
 */
export function SortSelect({ query }: { query: ShopQuery }) {
  return (
    <Form action="/shop" className="flex items-center gap-2">
      {query.q && <input type="hidden" name="q" value={query.q} />}
      {query.category && <input type="hidden" name="category" value={query.category} />}
      {query.brands.map((b) => (
        <input key={b} type="hidden" name="brand" value={b} />
      ))}
      {query.min !== undefined && <input type="hidden" name="min" value={query.min} />}
      {query.max !== undefined && <input type="hidden" name="max" value={query.max} />}
      {query.rating && <input type="hidden" name="rating" value={query.rating} />}

      <label htmlFor="shop-sort" className="text-sm text-stone">
        Sort by
      </label>
      <select
        id="shop-sort"
        name="sort"
        defaultValue={query.sort}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="h-10 rounded-control border border-line bg-white px-3 text-[0.95rem] font-medium focus:border-forest focus:ring-2 focus:ring-forest/15 focus:outline-none"
      >
        {Object.entries(SORTS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <noscript>
        <button type="submit" className="h-10 rounded-control border border-line bg-white px-3 text-sm font-semibold">
          Sort
        </button>
      </noscript>
    </Form>
  );
}
