import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "LOOMCUB express pan-India shipping timelines, rates, and tracking.",
};

export default function ShippingPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">Customer Care</p>
      <h1 className="font-serif text-4xl sm:text-5xl font-medium">Shipping Policy</h1>
      <div className="space-y-4 text-sm text-[#686159] leading-relaxed">
        <p><strong>Dispatch & Processing:</strong> All ready-to-ship LOOMCUB garments are dispatched within 24 business hours from our Mumbai atelier.</p>
        <p><strong>Complimentary Shipping:</strong> Orders valued at ₹1,999 or above qualify for complimentary express shipping across India. Orders under ₹1,999 carry a flat ₹149 express courier fee.</p>
        <p><strong>Delivery Timelines:</strong> Metro cities (Mumbai, Delhi NCR, Bengaluru, Pune, Hyderabad, Chennai, Kolkata) receive parcels in 2–3 business days. Tier-2 and Tier-3 destinations arrive in 4–6 business days via Shiprocket partners (BlueDart / Delhivery).</p>
        <p><strong>Order Tracking:</strong> A tracking number is automatically assigned upon order confirmation and visible inside your Account Portal.</p>
      </div>
    </div>
  );
}
