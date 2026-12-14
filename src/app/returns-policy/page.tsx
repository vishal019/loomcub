import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Return & Exchange Policy",
  description: "Easy 14-day exchanges and returns at LOOMCUB.",
};

export default function ReturnsPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">Customer Care</p>
      <h1 className="font-serif text-4xl sm:text-5xl font-medium">Return & Exchange Policy</h1>
      <div className="space-y-4 text-sm text-[#686159] leading-relaxed">
        <p><strong>14-Day Easy Exchanges:</strong> Kids grow overnight! You may exchange any unworn, unwashed garment with original tags within 14 days of delivery for a different size at zero extra pickup cost.</p>
        <p><strong>Returns & Refunds:</strong> If an item does not suit your needs, initiate a return request directly from your LOOMCUB Account Portal. Prepaid orders are refunded to the original payment source within 5–7 business days after quality inspection; COD orders are refunded via bank transfer / UPI.</p>
        <p><strong>Exceptions:</strong> Personalized gift notes or items returned without original tags cannot be accepted.</p>
      </div>
    </div>
  );
}
