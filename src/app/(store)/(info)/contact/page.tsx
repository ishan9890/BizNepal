import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { PageTitle } from "@/components/ui/page-title";

export const metadata: Metadata = { title: "Contact us" };

// Demo contact details: replace them with your business's real ones before launch.
const DETAILS = [
  { icon: Mail, label: "Email", value: "hello@biznepal.example", href: "mailto:hello@biznepal.example" },
  { icon: Phone, label: "Phone and WhatsApp", value: "+977 980-0000000", href: "tel:+9779800000000" },
  { icon: MapPin, label: "Workshop", value: "Jhamsikhel, Lalitpur, Bagmati Province" },
  { icon: Clock, label: "Hours", value: "Sunday to Friday, 10 AM to 6 PM" },
];

export default function ContactPage() {
  return (
    <>
      <PageTitle title="Contact us" intro="Questions about a product, an order or a return? We usually reply within one working day." />
      <ul className="grid max-w-3xl gap-4 sm:grid-cols-2">
        {DETAILS.map(({ icon: Icon, label, value, href }) => (
          <li key={label} className="flex gap-4 rounded-card border border-line bg-white p-5">
            <Icon size={22} strokeWidth={1.5} className="mt-0.5 shrink-0 text-forest" aria-hidden="true" />
            <div>
              <p className="text-sm text-stone">{label}</p>
              {href ? (
                <a href={href} className="font-semibold text-forest underline-offset-4 hover:underline">{value}</a>
              ) : (
                <p className="font-semibold text-ink">{value}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-8 max-w-3xl text-stone">When writing about an order, include your order number (it starts with BN-) so we can find it quickly.</p>
    </>
  );
}
