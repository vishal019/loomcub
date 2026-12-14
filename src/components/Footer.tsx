import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="bg-[#1C1A18] text-[#FAF7F2] border-t border-[#2E2A26] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo invert showTagline />
            <p className="text-sm text-[#D3C7B6] leading-relaxed max-w-sm">
              Thoughtfully designed children&apos;s fashion crafted in small batches from GOTS-certified organic cotton and breathable European flax linen.
            </p>
            <div className="space-y-2 text-xs text-[#D3C7B6]">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#C9A49A]" />
                14 Atelier Lane, Bandra West, Mumbai 400050
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#C9A49A]" />
                care@loomcub.com
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#C9A49A]" />
                +91 22 4890 2100 (Mon–Sat, 10 AM – 6 PM IST)
              </p>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full border border-[#3E3934] flex items-center justify-center hover:bg-[#FAF7F2] hover:text-[#1C1A18] transition-colors"
                aria-label="LOOMCUB Instagram"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <Link
                href="/contact"
                className="px-4 h-9 rounded-full border border-[#3E3934] text-xs font-medium inline-flex items-center hover:bg-[#FAF7F2] hover:text-[#1C1A18] transition-colors"
              >
                Atelier Concierge
              </Link>
            </div>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A49A]">Shop</h3>
            <ul className="space-y-2.5 text-sm text-[#D3C7B6]">
              <li><Link href="/shop?newArrival=true" className="hover:text-[#FAF7F2] transition-colors">New Arrivals</Link></li>
              <li><Link href="/collections/boys-collection" className="hover:text-[#FAF7F2] transition-colors">Boys Collection</Link></li>
              <li><Link href="/collections/girls-collection" className="hover:text-[#FAF7F2] transition-colors">Girls Collection</Link></li>
              <li><Link href="/collections/unisex-collection" className="hover:text-[#FAF7F2] transition-colors">Unisex Collection</Link></li>
              <li><Link href="/collections/everyday-essentials" className="hover:text-[#FAF7F2] transition-colors">Everyday Essentials</Link></li>
              <li><Link href="/collections/premium-sets" className="hover:text-[#FAF7F2] transition-colors">Premium Sets</Link></li>
            </ul>
          </div>

          {/* Age & Discover */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A49A]">Shop by Age</h3>
            <ul className="grid grid-cols-2 gap-2.5 text-sm text-[#D3C7B6]">
              <li><Link href="/shop?ageGroup=0-2%20Years" className="hover:text-[#FAF7F2]">0–2 Years</Link></li>
              <li><Link href="/shop?ageGroup=2-4%20Years" className="hover:text-[#FAF7F2]">2–4 Years</Link></li>
              <li><Link href="/shop?ageGroup=4-6%20Years" className="hover:text-[#FAF7F2]">4–6 Years</Link></li>
              <li><Link href="/shop?ageGroup=6-8%20Years" className="hover:text-[#FAF7F2]">6–8 Years</Link></li>
              <li><Link href="/shop?ageGroup=8-10%20Years" className="hover:text-[#FAF7F2]">8–10 Years</Link></li>
              <li><Link href="/shop?ageGroup=10-12%20Years" className="hover:text-[#FAF7F2]">10–12 Years</Link></li>
            </ul>
            <div className="pt-2 space-y-2 text-sm text-[#D3C7B6]">
              <Link href="/about" className="block hover:text-[#FAF7F2]">About LOOMCUB</Link>
              <Link href="/account" className="block hover:text-[#FAF7F2]">Track Your Order</Link>
            </div>
          </div>

          {/* Policies & Support */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A49A]">Customer Care</h3>
            <ul className="space-y-2.5 text-sm text-[#D3C7B6]">
              <li><Link href="/contact" className="hover:text-[#FAF7F2] transition-colors">Contact Us</Link></li>
              <li><Link href="/faq" className="hover:text-[#FAF7F2] transition-colors">FAQs & Size Help</Link></li>
              <li><Link href="/shipping-policy" className="hover:text-[#FAF7F2] transition-colors">Shipping Policy</Link></li>
              <li><Link href="/returns-policy" className="hover:text-[#FAF7F2] transition-colors">Return & Exchange Policy</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-[#FAF7F2] transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#FAF7F2] transition-colors">Terms & Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#2E2A26] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#938B81]">
          <p>© 2026 LOOMCUB Atelier Pvt. Ltd. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-2.5 py-1 rounded border border-[#3E3934] text-[#D3C7B6]">Razorpay Secured</span>
            <span className="px-2.5 py-1 rounded border border-[#3E3934] text-[#D3C7B6]">UPI / Cards</span>
            <span className="px-2.5 py-1 rounded border border-[#3E3934] text-[#D3C7B6]">Cash on Delivery</span>
            <span className="px-2.5 py-1 rounded border border-[#3E3934] text-[#D3C7B6]">GOTS Organic</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
