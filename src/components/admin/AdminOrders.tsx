"use client";

import React from "react";
import Link from "next/link";
import { Printer } from "lucide-react";
import { formatINR } from "@/lib/format";

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingCity: string;
  shippingPincode: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  trackingNumber: string | null;
  courierName: string | null;
  createdAt: string;
  items: { id: string; productName: string; size: string; quantity: number }[];
}

interface AdminReturn {
  id: string;
  type: string;
  reason: string;
  requestedSize: string | null;
  status: string;
  adminNotes: string | null;
  order: { orderNumber: string; customerName: string };
}

interface AdminOrdersProps {
  orders: AdminOrder[];
  returns: AdminReturn[];
  onRefresh: () => void;
  toast: (t: string, type?: "success" | "error" | "info") => void;
}

export function AdminOrders({ orders, returns, onRefresh, toast }: AdminOrdersProps) {
  const updateOrder = async (
    id: string,
    updates: { orderStatus?: string; paymentStatus?: string; trackingNumber?: string }
  ) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...updates }),
    });
    if (res.ok) {
      toast("Order updated");
      onRefresh();
    } else {
      toast("Unable to update order", "error");
    }
  };

  const updateReturn = async (returnId: string, returnStatus: string) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: returnId, returnId, returnStatus }),
    });
    if (res.ok) {
      toast("Return request updated");
      onRefresh();
    }
  };

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <div>
          <h2 className="font-serif text-3xl font-medium">Orders & Fulfillment ({orders.length})</h2>
          <p className="text-xs text-[#686159]">Update shipping status, manage payments, and print invoices.</p>
        </div>

        <div className="rounded-3xl bg-[#F3EDE3]/60 border border-[#E6DDD0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#D3C7B6] text-[#686159] uppercase text-[11px] tracking-wider bg-[#F3EDE3]">
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Customer & Address</th>
                  <th className="py-3.5 px-4">Items</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4">Order Status</th>
                  <th className="py-3.5 px-4">Tracking</th>
                  <th className="py-3.5 px-4 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DDD0]">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#FAF7F2]/60">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-sm">{o.orderNumber}</p>
                      <p className="text-[#686159]">{new Date(o.createdAt).toLocaleDateString("en-IN")}</p>
                      <p className="font-semibold mt-0.5">{formatINR(o.totalAmount)}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold">{o.customerName}</p>
                      <p className="text-[#686159]">{o.customerPhone}</p>
                      <p className="text-[#686159]">
                        {o.shippingCity} — {o.shippingPincode}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      {o.items.map((i) => (
                        <p key={i.id} className="text-[#686159]">
                          {i.quantity}× {i.productName} ({i.size})
                        </p>
                      ))}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium mb-1">{o.paymentMethod}</p>
                      <select
                        value={o.paymentStatus}
                        onChange={(e) => updateOrder(o.id, { paymentStatus: e.target.value })}
                        className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#D3C7B6] text-xs"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="PAID">PAID</option>
                        <option value="FAILED">FAILED</option>
                        <option value="REFUNDED">REFUNDED</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={o.orderStatus}
                        onChange={(e) => updateOrder(o.id, { orderStatus: e.target.value })}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#D3C7B6] text-xs font-semibold"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="PACKED">PACKED</option>
                        <option value="SHIPPED">SHIPPED</option>
                        <option value="DELIVERED">DELIVERED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-[11px] text-[#4F624A]">
                        {o.trackingNumber || "Awaiting dispatch"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/checkout/success?order=${encodeURIComponent(o.orderNumber)}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#D3C7B6] hover:border-[#1C1A18]"
                      >
                        <Printer className="w-3.5 h-3.5" /> Print
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Returns & Exchanges */}
      <div className="space-y-4">
        <h3 className="font-serif text-2xl font-medium">Returns & Exchange Requests ({returns.length})</h3>
        {returns.length === 0 ? (
          <p className="text-sm text-[#686159]">No active return requests.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {returns.map((r) => (
              <div key={r.id} className="p-5 rounded-2xl bg-[#F3EDE3] border border-[#E6DDD0] space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">
                    {r.order.orderNumber} · {r.type}
                  </span>
                  <select
                    value={r.status}
                    onChange={(e) => updateReturn(r.id, e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#D3C7B6] font-semibold"
                  >
                    <option value="REQUESTED">REQUESTED</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="PICKUP_SCHEDULED">PICKUP_SCHEDULED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
                <p className="text-[#686159]">Customer: {r.order.customerName}</p>
                <p>Reason: {r.reason}</p>
                {r.requestedSize && <p>Requested Size: <strong>{r.requestedSize}</strong></p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
