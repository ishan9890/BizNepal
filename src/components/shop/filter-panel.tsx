import Form from "next/form";
import Link from "next/link";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RATING_OPTIONS, shopHref, type ShopQuery } from "@/lib/validations/shop-query";

type Brand = { name: string; count: number };
const VISIBLE_BRANDS = 6;

/**
 * The filter form. It is a plain GET form: pressing "Apply" turns the boxes into a URL
 * like /shop?brand=Ilam+Estate&min=500. That works with JavaScript switched off, and the
 * URL can be bookmarked or shared. <Form> from next/form adds client-side navigation.
 *
 * Search, category and sort aren't edited here, so they travel along as hidden inputs.
 * Page is left out on purpose: new filters always start again on page 1.
 */
export function FilterPanel({ query, brands, idPrefix }: { query: ShopQuery; brands: Brand[]; idPrefix: string }) {
  const id = (name: string) => `${idPrefix}-${name}`;
  const hasFilters = query.brands.length > 0 || query.min !== undefined || query.max !== undefined || query.rating;

  return (
    <Form action="/shop" className="flex flex-col gap-7" aria-label="Filter products">
      {query.q && <input type="hidden" name="q" value={query.q} />}
      {query.category && <input type="hidden" name="category" value={query.category} />}
      {query.sort !== "featured" && <input type="hidden" name="sort" value={query.sort} />}

      {brands.length > 0 && (
        <fieldset>
          <legend className="mb-3 text-sm font-bold tracking-wide text-ink uppercase">Brand</legend>
          <ul className="flex flex-col gap-2">
            {brands.slice(0, VISIBLE_BRANDS).map((b, i) => (
              <BrandBox key={b.name} id={id(`brand-${i}`)} brand={b} checked={query.brands.includes(b.name)} />
            ))}
          </ul>
          {/* Long lists fold away. A native <details> needs no JavaScript; it starts open
              when one of the hidden brands is ticked, so a filter that is on is never hidden. */}
          {brands.length > VISIBLE_BRANDS && (
            <details className="mt-2" open={brands.slice(VISIBLE_BRANDS).some((b) => query.brands.includes(b.name))}>
              <summary className="cursor-pointer text-sm font-semibold text-forest">
                {brands.length - VISIBLE_BRANDS} more brands
              </summary>
              <ul className="mt-2 flex flex-col gap-2">
                {brands.slice(VISIBLE_BRANDS).map((b, i) => (
                  <BrandBox key={b.name} id={id(`brand-${i + VISIBLE_BRANDS}`)} brand={b} checked={query.brands.includes(b.name)} />
                ))}
              </ul>
            </details>
          )}
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-3 text-sm font-bold tracking-wide text-ink uppercase">Price (NPR)</legend>
        <div className="flex items-center gap-2">
          <PriceBox id={id("min")} name="min" label="Minimum price" placeholder="Min" value={query.min} />
          <span className="text-stone" aria-hidden="true">
            to
          </span>
          <PriceBox id={id("max")} name="max" label="Maximum price" placeholder="Max" value={query.max} />
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-sm font-bold tracking-wide text-ink uppercase">Rating</legend>
        <ul className="flex flex-col gap-2">
          {[...RATING_OPTIONS, undefined].map((r) => (
            <li key={r ?? "any"}>
              <label htmlFor={id(`rating-${r ?? "any"}`)} className="flex cursor-pointer items-center gap-2.5 text-[0.95rem]">
                <input
                  id={id(`rating-${r ?? "any"}`)}
                  type="radio"
                  name="rating"
                  value={r ?? ""}
                  defaultChecked={query.rating === r}
                  className="size-4 accent-forest"
                />
                {r ? (
                  <span className="flex items-center gap-1">
                    <Star size={14} className="fill-marigold text-marigold" aria-hidden="true" />
                    {r} stars and up
                  </span>
                ) : (
                  <span>Any rating</span>
                )}
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      <div className="flex items-center gap-3">
        <Button type="submit" className="flex-1">
          Apply filters
        </Button>
        {hasFilters && (
          <Link
            href={shopHref(query, { brands: [], min: undefined, max: undefined, rating: undefined, page: 1 })}
            className="text-sm font-semibold text-forest underline-offset-4 hover:underline"
          >
            Clear
          </Link>
        )}
      </div>
    </Form>
  );
}

function BrandBox({ id, brand, checked }: { id: string; brand: Brand; checked: boolean }) {
  return (
    <li>
      <label htmlFor={id} className="flex cursor-pointer items-center gap-2.5 text-[0.95rem]">
        <input id={id} type="checkbox" name="brand" value={brand.name} defaultChecked={checked} className="size-4 accent-forest" />
        <span className="flex-1">{brand.name}</span>
        <span className="text-sm text-stone">{brand.count}</span>
      </label>
    </li>
  );
}

function PriceBox({ id, name, label, placeholder, value }: { id: string; name: string; label: string; placeholder: string; value?: number }) {
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type="number"
        inputMode="numeric"
        min={0}
        step={1}
        placeholder={placeholder}
        defaultValue={value}
        className="h-10 w-full min-w-0 rounded-control border border-line bg-white px-3 text-[0.95rem] focus:border-forest focus:ring-2 focus:ring-forest/15 focus:outline-none"
      />
    </>
  );
}
