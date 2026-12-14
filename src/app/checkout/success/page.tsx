"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Printer, Package, ArrowRight } from "lucide-react";
import { formatINR } from "@/lib/format";

interface OrderReceipt {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingLine1: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  trackingNumber: string | null;
  courierName: string | null;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    size: string;
    colorName: string;
    image: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order") || "";
  const [order, setOrder] = useState<OrderReceipt | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!orderNumber) {
        if (!cancelled) setLoading(false);
        return;
      }
      try {
        const r = await fetch(`/api/orders?orderNumber=${encodeURIComponent(orderNumber)}`);
        const data = r.ok ? await r.json() : null;
        if (!cancelled && data?.order) setOrder(data.order);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [orderNumber]);

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-[#686159]">Loading receipt...</div>;
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-4xl">Order Confirmation</h1>
        <p className="text-sm text-[#686159]">We couldn&apos;t locate that order number.</p>
        <Link href="/shop" className="inline-block px-6 py-3 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs uppercase tracking-widest">
          Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="rounded-3xl bg-[#FAF7F2] border border-[#E6DDD0] p-6 sm:p-10 shadow-sm space-y-8">
        <div className="text-center space-y-3 border-b border-[#E6DDD0] pb-8">
          <div className="w-14 h-14 rounded-full bg-[#EEF1EC] text-[#4F624A] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">
            Thank You for Choosing LOOMCUB
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium">Order Confirmed</h1>
          <p className="text-sm text-[#686159]">
            Order <strong className="text-[#1C1A18]">{order.orderNumber}</strong> · Confirmation sent to {order.customerEmail}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 text-sm">
          <div className="p-4 rounded-2xl bg-[#F3EDE3] space-y-1">
            <p className="text-[11px] uppercase tracking-widest font-semibold text-[#686159]">Shipping To</p>
            <p className="font-semibold">{order.customerName}</p>
            <p className="text-[#686159]">{order.shippingLine1}</p>
            <p className="text-[#686159]">
              {order.shippingCity}, {order.shippingState} — {order.shippingPincode}
            </p>
            <p className="text-[#686159]">Phone: {order.customerPhone}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#F3EDE3] space-y-1">
            <p className="text-[11px] uppercase tracking-widest font-semibold text-[#686159]">Fulfillment & Payment</p>
            <p>
              Payment: <strong>{order.paymentMethod}</strong> ({order.paymentStatus})
            </p>
            <p>
              Status: <strong>{order.orderStatus}</strong>
            </p>
            {order.trackingNumber && (
              <p className="flex items-center gap-1.5 text-[#4F624A] font-medium pt-1">
                <Package className="w-4 h-4" /> {order.courierName}: {order.trackingNumber}
              </p>
            )}
          </div>
        </div>

        <div className="divide-y divide-[#E6DDD0] border-y border-[#E6DDD0]">
          {order.items.map((item) => (
            <div key={item.id} className="py-4 flex items-center gap-4">
              <img src={item.image} alt={item.productName} className="w-14 h-18 rounded-xl object-cover bg-[#F3EDE3]" />
              <div className="flex-1">
                <p className="font-medium text-sm">{item.productName}</p>
                <p className="text-xs text-[#686159]">
                  {item.colorName} · Size {item.size} · Qty {item.quantity}
                </p>
              </div>
              <p className="text-sm font-semibold">{formatINR(item.totalPrice)}</p>
            </div>
          ))}
        </div>

        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-[#686159]">
            <span>Subtotal</span>
            <span>{formatINR(order.subtotal)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-[#4F624A]">
              <span>Discount</span>
              <span>-{formatINR(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#686159]">
            <span>Shipping</span>
            <span>{order.shippingAmount === 0 ? "Complimentary" : formatINR(order.shippingAmount)}</span>
          </div>
          <div className="flex justify-between font-semibold text-lg pt-2 border-t border-[#E6DDD0]">
            <span>Total Paid</span>
            <span>{formatINR(order.totalAmount)}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2 no-print">
          <button
            onClick={() => window.print()}
            className="px-6 py-3 rounded-full border border-[#1C1A18] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-[#F3EDE3]"
          >
            <Printer className="w-4 h-4" /> Print Invoice
          </button>
          <Link
            href="/account?tab=orders"
            className="px-6 py-3 rounded-full border border-[#D3C7B6] text-xs font-semibold uppercase tracking-wider hover:border-[#1C1A18]"
          >
            Track Order
          </Link>
          <Link
            href="/shop"
            className="ml-auto px-7 py-3 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2"
          >
            Continue Shopping <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm">Loading receipt...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
