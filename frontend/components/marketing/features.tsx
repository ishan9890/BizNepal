import { Boxes, FileText, ReceiptText, Truck, Users, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

type Feature = { icon: LucideIcon; title: string; text: string };

const FEATURES: Feature[] = [
  { icon: ReceiptText, title: "Sales and invoices", text: "Record sales, apply discounts and tax, track payment methods, and handle refunds." },
  { icon: Boxes, title: "Inventory", text: "Stock levels, movement history, low-stock alerts and expiry tracking where it matters." },
  { icon: Users, title: "Customers", text: "Anonymous customer IDs with purchase history, so you learn behaviour without collecting personal details." },
  { icon: Wallet, title: "Expenses", text: "Rent, salaries, electricity and your own categories, tied to profitability reports." },
  { icon: Truck, title: "Suppliers", text: "Supplier profiles, purchase orders and outstanding payments in one place." },
  { icon: FileText, title: "Reports", text: "Daily to annual reports, with Nepal fiscal-year support and CSV, Excel and PDF export." },
];

export function Features() {
  return (
    <section id="features" className="border-b border-line bg-white py-16 lg:py-20">
      <Container>
        <SectionHeading eyebrow="02 · Features" title="The everyday work of a business, in one place">
          A management platform first. The intelligence features build on the data you record here.
        </SectionHeading>
        <div className="mt-10 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-white p-6">
              <Icon size={22} className="text-forest" aria-hidden="true" />
              <h3 className="mt-4 text-base font-bold text-forest">{title}</h3>
              <p className="mt-2 text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}