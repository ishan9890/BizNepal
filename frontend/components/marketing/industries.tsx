import { Shirt, ShoppingBasket, Smartphone, UtensilsCrossed } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

type Industry = { icon: LucideIcon; name: string; text: string };

const INDUSTRIES: Industry[] = [
  { icon: ShoppingBasket, name: "Grocery", text: "Expiry dates, stock levels and supplier management." },
  { icon: Shirt, name: "Clothing", text: "Size and colour variants for every product." },
  { icon: UtensilsCrossed, name: "Restaurants", text: "Menu items, ingredients and daily demand." },
  { icon: Smartphone, name: "Electronics", text: "Serial numbers, warranty and product models." },
];

export function Industries() {
  return (
    <section id="industries" className="border-b border-line bg-white py-16 lg:py-20">
      <Container>
        <SectionHeading eyebrow="04 · Industries" title="Configured for how your business actually works">
          Different shops track different things, so product and inventory fields adapt to the
          industry. Supermarkets, wholesalers and online sellers are supported too.
        </SectionHeading>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {INDUSTRIES.map(({ icon: Icon, name, text }) => (
            <div key={name} className="border-t border-forest pt-4">
              <Icon size={22} className="text-terracotta-deep" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-forest">{name}</h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}