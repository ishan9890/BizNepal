import Form from "next/form";
import { Search } from "lucide-react";

/**
 * <Form> from next/form: a normal GET form (works without JavaScript) that, once
 * the page is interactive, navigates like a <Link> instead of reloading.
 * Submitting "pashmina" goes to /shop?q=pashmina.
 */
export function SearchForm({ id = "site-search" }: { id?: string }) {
  return (
    <Form action="/shop" role="search" className="relative w-full">
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-stone" aria-hidden="true" />
      <input
        id={id}
        name="q"
        type="search"
        placeholder="Search tea, pashmina, singing bowls…"
        className="h-11 w-full rounded-pill border border-line bg-white pr-4 pl-10 text-[0.95rem] text-ink placeholder:text-stone/80 focus:border-forest focus:ring-2 focus:ring-forest/15 focus:outline-none"
      />
    </Form>
  );
}
