import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How LOOMCUB protects your personal data and payment security.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">Legal</p>
      <h1 className="font-serif text-4xl sm:text-5xl font-medium">Privacy Policy</h1>
      <div className="space-y-4 text-sm text-[#686159] leading-relaxed">
        <p>LOOMCUB Atelier Pvt. Ltd. collects only the information required to process your orders, deliver parcels, and improve your shopping experience (such as your name, email, shipping address, and phone number).</p>
        <p>All online payments are processed over encrypted Razorpay gateways with cryptographic HMAC signature verification. LOOMCUB never stores raw card numbers or UPI PINs.</p>
        <p>To request deletion or export of your account data, please email care@loomcub.com.</p>
      </div>
    </div>
  );
}
