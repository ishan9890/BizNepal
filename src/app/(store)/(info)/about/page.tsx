import type { Metadata } from "next";
import { PageTitle } from "@/components/ui/page-title";

export const metadata: Metadata = { title: "About us" };

export default function AboutPage() {
  return (
    <>
      <PageTitle title="About BizNepal Store" intro="We sell everyday goods and gifts made in Nepal, and send them to every district in the country." />
      <div className="prose-store">
        <h2>Why we started</h2>
        <p>
          Nepal makes wonderful things: orthodox tea in Ilam, dhaka cloth in Palpa, copperware in Patan, herbs and oils in
          Mustang. Most of it is hard to find outside the town where it’s made. We bring it together in one shop, with fair
          prices and honest descriptions.
        </p>
        <h2>How we work</h2>
        <ul>
          <li>We buy from small producers and cooperatives, and list the maker as the brand on every product.</li>
          <li>Everything is packed by hand at our workshop in Kathmandu.</li>
          <li>Prices are in Nepali rupees and already include VAT. Shipping is shown before you pay.</li>
        </ul>
        <h2>Talk to us</h2>
        <p>
          Questions about a product or an order? <a href="/contact">Contact us</a> and a real person will reply.
        </p>
      </div>
    </>
  );
}
