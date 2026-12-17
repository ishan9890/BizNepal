import type { Metadata } from "next";
import { PageTitle } from "@/components/ui/page-title";

export const metadata: Metadata = { title: "Privacy policy" };

// A plain-language starting point, not legal advice. Have it reviewed before launch.
export default function PrivacyPage() {
  return (
    <>
      <PageTitle title="Privacy policy" intro="What we collect, why, and what you can ask us to do with it. Last updated December 2026." />
      <div className="prose-store">
        <h2>What we collect</h2>
        <ul>
          <li>Your name, email address and, if you add them, your phone number and delivery addresses.</li>
          <li>Your orders, reviews, cart and wishlist.</li>
          <li>Technical records needed to keep your account safe, such as when and from which browser you logged in.</li>
        </ul>
        <h2>What we don’t collect</h2>
        <p>We never see or store your Khalti or eSewa PIN or password. Payments happen on the provider’s own page; we only receive confirmation that you paid.</p>
        <h2>Why we use it</h2>
        <ul>
          <li>To deliver your orders and contact you about them.</li>
          <li>To protect your account, for example by limiting repeated failed logins.</li>
          <li>To keep records the law requires for sales and tax.</li>
        </ul>
        <h2>Who we share it with</h2>
        <p>Only the couriers who deliver your parcel (name, phone and address), the payment provider you choose, and our email provider for order messages. We don’t sell your data or use advertising trackers.</p>
        <h2>Your choices</h2>
        <p>You can update your profile at any time in your account. To get a copy of your data or close your account, <a href="/contact">contact us</a>. Order records we must keep for tax reasons are kept for as long as the law requires.</p>
        <h2>Cookies</h2>
        <p>We use one essential cookie to keep you logged in. It can’t be read by other websites or by scripts on our pages.</p>
      </div>
    </>
  );
}
