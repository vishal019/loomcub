"use client";

import React from "react";
import { IndianRupee, ShoppingBag, Users, Clock, CheckCircle2, Mail, AlertTriangle } from "lucide-react";
import { formatINR } from "@/lib/format";

interface OverviewProps {
  stats: {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    deliveredOrders: number;
    totalCustomers: number;
    subscriberCount: number;
  };
  salesChart: { label: string; revenue: number; orders: number }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    customerName: string;
    totalAmount: number;
    orderStatus: string;
    paymentStatus: string;
    createdAt: string;
  }[];
  lowStockVariants: {
    id: string;
    size: string;
    colorName: string;
    stock: number;
    sku: string;
    product: { name: string; slug: string };
  }[];
}

export function AdminOverview({ stats, salesChart, recentOrders, lowStockVariants }: OverviewProps) {
  const cards = [
    { label: "Total Revenue", value: formatINR(stats.totalRevenue), icon: IndianRupee, tone: "bg-[#EEF1EC]" },
    { label: "Total Orders", value: String(stats.totalOrders), icon: ShoppingBag, tone: "bg-[#F3EDE3]" },
    { label: "Customers", value: String(stats.totalCustomers), icon: Users, tone: "bg-[#F5EBE7]" },
    { label: "Pending / Active", value: String(stats.pendingOrders), icon: Clock, tone: "bg-[#EFEAE0]" },
    { label: "Delivered", value: String(stats.deliveredOrders), icon: CheckCircle2, tone: "bg-[#EEF1EC]" },
    { label: "Club Subscribers", value: String(stats.subscriberCount), icon: Mail, tone: "bg-[#F3EDE3]" },
  ];

  const maxRevenue = Math.max(1, ...salesChart.map((d) => d.revenue));

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className={`p-5 rounded-2xl border border-[#E6DDD0] ${c.tone} space-y-2`}>
              <div className="flex items-center justify-between text-[#686159]">
                <span className="text-[11px] uppercase tracking-wider font-semibold">{c.label}</span>
                <Icon className="w-4 h-4" />
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1A18]">{c.value}</p>
            </div>
          );
        })}
      </div>

      {/* Analytics Chart + Low Stock */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl bg-[#F3EDE3]/70 border border-[#E6DDD0] p-6 space-y-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#686159] font-semibold">Sales Analytics</p>
            <h3 className="font-serif text-2xl font-medium">Revenue Trend</h3>
          </div>
          {salesChart.length === 0 ? (
            <p className="text-sm text-[#686159] py-8">No sales data yet.</p>
          ) : (
            <div className="flex items-end gap-4 h-52 pt-4">
              {salesChart.map((bar) => {
                const heightPct = Math.max(12, Math.round((bar.revenue / maxRevenue) * 100));
                return (
                  <div key={bar.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[11px] font-semibold text-[#1C1A18]">{formatINR(bar.revenue)}</span>
                    <div
                      className="w-full max-w-[48px] rounded-t-xl bg-[#7D8E78] transition-all"
                      style={{ height: `${heightPct}%` }}
                      title={`${bar.orders} orders`}
                    />
                    <span className="text-[11px] text-[#686159]">{bar.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-[#F3EDE3]/70 border border-[#E6DDD0] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#B8735B] font-semibold">Inventory Health</p>
              <h3 className="font-serif text-2xl font-medium">Low Stock Alerts</h3>
            </div>
            <AlertTriangle className="w-5 h-5 text-[#B8735B]" />
          </div>
          {lowStockVariants.length === 0 ? (
            <p className="text-sm text-[#4F624A]">All variants are well stocked!</p>
          ) : (
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {lowStockVariants.map((v) => (
                <div key={v.id} className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#E6DDD0] text-xs">
                  <div>
                    <p className="font-semibold">{v.product.name}</p>
                    <p className="text-[#686159]">
                      {v.colorName} · {v.size} ({v.sku})
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F5EBE7] text-[#B8735B] font-semibold">
                    {v.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-3xl bg-[#F3EDE3]/70 border border-[#E6DDD0] p-6 space-y-4">
        <h3 className="font-serif text-2xl font-medium">Recent Orders</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#D3C7B6] text-[#686159] uppercase text-[11px] tracking-wider">
                <th className="py-2.5 pr-4">Order #</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Payment</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DDD0]">
              {recentOrders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 pr-4 font-semibold">{o.orderNumber}</td>
                  <td className="py-3 pr-4">{o.customerName}</td>
                  <td className="py-3 pr-4 text-[#686159]">{new Date(o.createdAt).toLocaleDateString("en-IN")}</td>
                  <td className="py-3 pr-4">{o.paymentStatus}</td>
                  <td className="py-3 pr-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#D3C7B6] text-xs">
                      {o.orderStatus}
                    </span>
                  </td>
                  <td className="py-3 text-right font-semibold">{formatINR(o.totalAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
