import type { Metadata } from "next";
import { PageTitle } from "@/components/ui/page-title";

export const metadata: Metadata = { title: "Shipping and returns" };

export default function ShippingReturnsPage() {
  return (
    <>
      <PageTitle title="Shipping and returns" intro="How your order reaches you, what it costs, and how to send something back." />
      <div className="prose-store">
        <h2>Delivery options</h2>
        <ul>
          <li><strong>Standard, Rs 150:</strong> 2 to 3 days inside the Kathmandu valley, 4 to 7 days elsewhere in Nepal.</li>
          <li><strong>Express, Rs 300:</strong> next working day inside the Kathmandu valley.</li>
          <li><strong>Pickup, free:</strong> collect from our Lalitpur workshop once we tell you the order is ready.</li>
        </ul>
        <p>Remote areas can take longer in the monsoon or during festivals. We send you the courier’s tracking number as soon as your parcel leaves.</p>
        <h2>Returns</h2>
        <p>If you’re not happy with an item, you can return it within 7 days of delivery when it is unused and in its original packing.</p>
        <p>For hygiene reasons we can’t take back food, opened cosmetics or lit incense, unless they arrived damaged.</p>
        <h2>Damaged or wrong items</h2>
        <p>Tell us within 48 hours of delivery with a photo, and we’ll replace the item or refund it in full, including delivery.</p>
        <h2>Refunds</h2>
        <p>Refunds go back to the way you paid: Khalti or eSewa payments to the same wallet, cash payments by bank transfer or wallet. We process them within 5 working days of receiving the return.</p>
      </div>
    </>
  );
}
