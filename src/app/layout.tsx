import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "LOOMCUB | Little Styles. Big Adventures. — Premium Kids Fashion",
    template: "%s | LOOMCUB",
  },
  description:
    "Thoughtfully designed organic linen and GOTS-certified cotton kidswear for ages 0–12 years. Discover timeless boys, girls, and unisex collections crafted for comfort and movement.",
  keywords: [
    "LOOMCUB",
    "premium kids fashion",
    "organic cotton kidswear India",
    "kids linen clothing",
    "boys linen shirt",
    "girls embroidered dress",
    "unisex toddler clothes",
  ],
  openGraph: {
    title: "LOOMCUB — Little Styles. Big Adventures.",
    description: "Thoughtfully designed clothing for every little moment.",
    url: siteUrl,
    siteName: "LOOMCUB",
    images: [{ url: "/images/hero-editorial.jpg", width: 1344, height: 756, alt: "LOOMCUB Editorial Kidswear" }],
    locale: "en_IN",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "LOOMCUB",
    url: siteUrl,
    logo: `${siteUrl}/images/hero-editorial.jpg`,
    slogan: "Little Styles. Big Adventures.",
    sameAs: ["https://instagram.com/loomcub.atelier"],
  };

  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable} antialiased`}>
      <body className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1C1A18]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c") }}
        />
        <StoreProvider>
          <Navbar />
          <CartDrawer />
          <main className="flex-1">{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
