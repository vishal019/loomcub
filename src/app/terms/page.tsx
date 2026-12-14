import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms of service for shopping on LOOMCUB.",
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">Legal</p>
      <h1 className="font-serif text-4xl sm:text-5xl font-medium">Terms & Conditions</h1>
      <div className="space-y-4 text-sm text-[#686159] leading-relaxed">
        <p>By accessing or purchasing from LOOMCUB, you agree to these terms of service. All prices are listed in Indian Rupees (INR) inclusive of applicable GST.</p>
        <p>Natural dyes and hand-finished linen textures may display subtle organic variations that celebrate the authenticity of our small-batch textiles.</p>
        <p>Promotional coupon codes are subject to minimum order thresholds, validity periods, and single-use limits where specified.</p>
      </div>
    </div>
  );
}
