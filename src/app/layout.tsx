import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";

// next/font downloads the fonts at build time and serves them from our own
// domain: faster pages, and no request to Google from the visitor's browser.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "BizNepal Store", template: "%s · BizNepal Store" },
  description: "Shop quality products from Nepali makers, delivered across Nepal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
