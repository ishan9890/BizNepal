import type { Metadata } from "next";
import { PageTitle } from "@/components/ui/page-title";

export const metadata: Metadata = { title: "Terms and conditions" };

// A plain-language starting point, not legal advice. Have it reviewed before launch.
export default function TermsPage() {
  return (
    <>
      <PageTitle title="Terms and conditions" intro="The agreement between you and BizNepal Store when you use this website and buy from us. Last updated December 2026." />
      <div className="prose-store">
        <h2>Your account</h2>
        <p>Keep your password private. You’re responsible for orders placed from your account. If you think someone else has used it, change your password and choose “Log out on all devices”.</p>
        <h2>Prices and payment</h2>
        <p>Prices are in Nepali rupees and include VAT. The price you pay is the one shown at checkout, calculated by our system when you place the order. If an obvious pricing mistake slips through, we’ll contact you before shipping and you can cancel for a full refund.</p>
        <h2>Orders</h2>
        <p>An order is accepted when we confirm it by email. We may cancel an order if an item is out of stock or a payment can’t be verified, and we refund anything already paid.</p>
        <h2>Delivery, returns and refunds</h2>
        <p>See <a href="/shipping-returns">Shipping and returns</a>.</p>
        <h2>Reviews</h2>
        <p>Only customers who received a product can review it. We check reviews before publishing and remove ones that are abusive, off-topic or contain personal information.</p>
        <h2>Contact</h2>
        <p>Questions about these terms? <a href="/contact">Contact us</a>.</p>
      </div>
    </>
  );
}
