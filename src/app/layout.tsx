import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import "./globals.css";

/*
 * Two typefaces with two clear jobs:
 * - Bricolage Grotesque (display): warm, slightly quirky letterforms with real
 *   character at large sizes. Used for headings, prices and the logo.
 * - Instrument Sans (body): calm and very readable at small sizes on phones.
 * next/font serves them from our own domain: fast, and no tracking by Google.
 */
const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "BizNepal Store: things made in Nepal", template: "%s · BizNepal Store" },
  description: "Tea, pashmina, singing bowls, spices and more from Nepali makers, delivered across Nepal.",
};

export const viewport: Viewport = { themeColor: "#163a2f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
