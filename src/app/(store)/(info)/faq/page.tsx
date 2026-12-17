import type { Metadata } from "next";
import { PageTitle } from "@/components/ui/page-title";

export const metadata: Metadata = { title: "Questions and answers" };

const FAQ = [
  { q: "Where do you deliver?", a: "To all 77 districts of Nepal. Inside the Kathmandu valley it usually takes 2 to 3 days, elsewhere 4 to 7 days. We don't ship outside Nepal yet." },
  { q: "How much is delivery?", a: "Standard delivery is Rs 150, express delivery inside the valley is Rs 300, and pickup from our Lalitpur workshop is free. You see the exact amount at checkout before paying." },
  { q: "How can I pay?", a: "With Khalti, eSewa, or cash on delivery. We never ask for your wallet PIN or password by phone or message." },
  { q: "Can I cancel an order?", a: "Yes, until it ships. Open the order in your account and choose Cancel. If you already paid online, the money goes back to the same wallet." },
  { q: "How do returns work?", a: "Unused items in their original packing can be returned within 7 days of delivery. Food, opened cosmetics and incense can't be returned for hygiene reasons. See Shipping and returns for details." },
  { q: "Are the products really made in Nepal?", a: "Yes. Every product lists its maker as the brand, and we buy directly from them or their cooperative." },
  { q: "Do I need an account to order?", a: "Yes. An account lets you track orders, save addresses and keep your cart on every device. It takes a minute to create." },
];

/**
 * <details> and <summary> are built into HTML: they open and close without any
 * JavaScript and work with keyboards and screen readers out of the box.
 */
export default function FaqPage() {
  return (
    <>
      <PageTitle title="Questions and answers" intro="The things customers ask us most. Can't find yours? Contact us." />
      <div className="max-w-3xl divide-y divide-line border-y border-line">
        {FAQ.map(({ q, a }) => (
          <details key={q} className="group py-1">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-heading text-lg font-bold text-forest [&::-webkit-details-marker]:hidden">
              {q}
              <span aria-hidden="true" className="text-2xl leading-none font-normal text-stone transition-transform group-open:rotate-45 motion-reduce:transition-none">+</span>
            </summary>
            <p className="max-w-[65ch] pb-5 leading-relaxed text-ink">{a}</p>
          </details>
        ))}
      </div>
    </>
  );
}
