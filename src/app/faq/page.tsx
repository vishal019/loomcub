"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How do I choose the right LOOMCUB size for my child?",
    a: "LOOMCUB silhouettes feature relaxed comfort ease. You can click 'Size Guide' on any product page to compare height, chest, and waist measurements in cm. If your child is between sizes, we recommend sizing up.",
  },
  {
    q: "Are your fabrics safe for babies and sensitive skin?",
    a: "Yes. Every piece is woven from GOTS-certified organic cotton, double-gauze muslin, or European flax linen, washed with natural enzymes and dyed using AZO-free pigments. Neck labels are soft-printed or concealed.",
  },
  {
    q: "How long does shipping take across India?",
    a: "Orders placed before 2 PM IST ship the same business day from our Mumbai studio. Metro deliveries arrive in 2–3 business days and rest-of-India deliveries in 3–5 business days. Express shipping is complimentary above ₹1,999.",
  },
  {
    q: "How do 14-day exchanges and returns work?",
    a: "Unworn items with original tags can be exchanged for another size or returned within 14 days of delivery directly from your Account Portal under 'Orders & Tracking'. Doorstep reverse pickup is complimentary for exchanges.",
  },
  {
    q: "Do you offer Cash on Delivery (COD)?",
    a: "Yes, COD is available across 19,000+ serviceable Indian PIN codes alongside UPI, Credit/Debit Cards, and Net Banking via Razorpay.",
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div className="text-center space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">Help Center</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium">Frequently Asked Questions</h1>
      </div>
      <div className="divide-y divide-[#E6DDD0] border-y border-[#E6DDD0]">
        {FAQS.map((item, idx) => (
          <div key={item.q}>
            <button
              onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              className="w-full py-5 flex items-center justify-between text-left gap-4"
            >
              <span className="font-serif text-xl sm:text-2xl font-medium">{item.q}</span>
              <ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${openIdx === idx ? "rotate-180" : ""}`} />
            </button>
            {openIdx === idx && (
              <p className="pb-5 text-sm text-[#686159] leading-relaxed">{item.a}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
