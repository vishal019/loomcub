import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const metadata: Metadata = {
  title: "Secure Checkout",
  description: "Complete your LOOMCUB order with UPI, Credit/Debit Cards, NetBanking, or COD.",
};

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-[#686159]">
          Loading secure checkout...
        </div>
      }
    >
      <CheckoutClient />
    </Suspense>
  );
}
