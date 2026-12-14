"use client";

import React, { useState } from "react";
import { Trash2, Plus, Download } from "lucide-react";

interface CouponItem {
  id: string;
  code: string;
  description: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minOrderAmount: number;
  usedCount: number;
  isActive: boolean;
}

interface BannerItem {
  id: string;
  title: string;
  subtitle: string | null;
  placement: string;
  isActive: boolean;
}

interface SubscriberItem {
  id: string;
  email: string;
  createdAt: string;
}

interface CustomerItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN";
  createdAt: string;
  orders: { id: string; orderNumber: string; totalAmount: number; orderStatus: string }[];
}

export function AdminMarketing({
  coupons,
  banners,
  subscribers,
  onRefresh,
  toast,
}: {
  coupons: CouponItem[];
  banners: BannerItem[];
  subscribers: SubscriberItem[];
  onRefresh: () => void;
  toast: (t: string, type?: "success" | "error" | "info") => void;
}) {
  const [couponCode, setCouponCode] = useState("");
  const [couponDesc, setCouponDesc] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENTAGE" | "FIXED">("PERCENTAGE");
  const [discountValue, setDiscountValue] = useState("15");
  const [minOrderAmount, setMinOrderAmount] = useState("1499");

  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerPlacement, setBannerPlacement] = useState<"ANNOUNCEMENT" | "HERO" | "PROMO">("ANNOUNCEMENT");

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/marketing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_coupon",
        code: couponCode,
        description: couponDesc,
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount),
      }),
    });
    if (res.ok) {
      setCouponCode("");
      setCouponDesc("");
      toast("Coupon created");
      onRefresh();
    } else {
      const d = await res.json();
      toast(d.error || "Failed to create coupon", "error");
    }
  };

  const toggleCoupon = async (c: CouponItem) => {
    await fetch("/api/admin/marketing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_coupon", id: c.id, isActive: !c.isActive }),
    });
    onRefresh();
  };

  const deleteCoupon = async (id: string) => {
    await fetch("/api/admin/marketing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_coupon", id }),
    });
    toast("Coupon removed", "info");
    onRefresh();
  };

  const createBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/marketing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_banner",
        title: bannerTitle,
        placement: bannerPlacement,
      }),
    });
    if (res.ok) {
      setBannerTitle("");
      toast("Banner published");
      onRefresh();
    }
  };

  const toggleBanner = async (b: BannerItem) => {
    await fetch("/api/admin/marketing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_banner", id: b.id, isActive: !b.isActive }),
    });
    onRefresh();
  };

  const exportSubscribersCsv = () => {
    const csv = ["email,subscribed_at", ...subscribers.map((s) => `${s.email},${s.createdAt}`)].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "loomcub-subscribers.csv";
    a.click();
  };

  return (
    <div className="space-y-10">
      {/* Coupons */}
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-serif text-3xl font-medium">Coupons & Discounts</h2>
          <div className="space-y-3">
            {coupons.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl bg-[#F3EDE3] border border-[#E6DDD0] flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm">{c.code}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#FAF7F2] text-[10px] font-semibold">
                      {c.discountType === "PERCENTAGE" ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`}
                    </span>
                    <span className="text-xs text-[#686159]">Used {c.usedCount}×</span>
                  </div>
                  <p className="text-xs text-[#686159] mt-0.5">{c.description} · Min ₹{c.minOrderAmount}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleCoupon(c)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                      c.isActive ? "bg-[#7D8E78] text-[#FAF7F2]" : "bg-[#E6DDD0] text-[#686159]"
                    }`}
                  >
                    {c.isActive ? "Active" : "Paused"}
                  </button>
                  <button onClick={() => deleteCoupon(c.id)} className="p-1.5 text-[#B8735B]">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={createCoupon} className="lg:col-span-5 p-6 rounded-3xl bg-[#F3EDE3] border border-[#E6DDD0] space-y-3.5 h-fit">
          <h3 className="font-serif text-2xl flex items-center gap-1.5"><Plus className="w-4 h-4" /> Create Coupon</h3>
          <input
            required
            placeholder="Code (e.g. SUMMER15)"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
            className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm uppercase"
          />
          <input
            required
            placeholder="Description (e.g. 15% off Summer Linen)"
            value={couponDesc}
            onChange={(e) => setCouponDesc(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as "PERCENTAGE" | "FIXED")}
              className="px-2.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-xs"
            >
              <option value="PERCENTAGE">% Off</option>
              <option value="FIXED">Flat ₹</option>
            </select>
            <input
              type="number"
              required
              placeholder="Value"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
            />
            <input
              type="number"
              required
              placeholder="Min ₹"
              value={minOrderAmount}
              onChange={(e) => setMinOrderAmount(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
            />
          </div>
          <button type="submit" className="w-full py-3 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-widest">
            Create Coupon
          </button>
        </form>
      </div>

      {/* Banners & Subscribers */}
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="p-6 rounded-3xl bg-[#F3EDE3]/70 border border-[#E6DDD0] space-y-4">
          <h3 className="font-serif text-2xl font-medium">Homepage Banners</h3>
          <form onSubmit={createBanner} className="flex gap-2">
            <input
              required
              placeholder="Banner headline..."
              value={bannerTitle}
              onChange={(e) => setBannerTitle(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-xs"
            />
            <select
              value={bannerPlacement}
              onChange={(e) => setBannerPlacement(e.target.value as "ANNOUNCEMENT" | "HERO" | "PROMO")}
              className="px-2.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-xs"
            >
              <option value="ANNOUNCEMENT">Announcement</option>
              <option value="HERO">Hero</option>
              <option value="PROMO">Promo</option>
            </select>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#1C1A18] text-[#FAF7F2] text-xs font-medium">
              Add
            </button>
          </form>
          <div className="space-y-2">
            {banners.map((b) => (
              <div key={b.id} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E6DDD0] flex items-center justify-between text-xs gap-3">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B8735B]">{b.placement}</span>
                  <p className="font-medium">{b.title}</p>
                </div>
                <button
                  onClick={() => toggleBanner(b)}
                  className={`px-3 py-1 rounded-full text-[10px] font-semibold ${
                    b.isActive ? "bg-[#7D8E78] text-[#FAF7F2]" : "bg-[#E6DDD0] text-[#686159]"
                  }`}
                >
                  {b.isActive ? "Live" : "Hidden"}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-[#F3EDE3]/70 border border-[#E6DDD0] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-2xl font-medium">Newsletter Subscribers ({subscribers.length})</h3>
            <button
              onClick={exportSubscribersCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#1C1A18] text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {subscribers.map((s) => (
              <div key={s.id} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E6DDD0] flex items-center justify-between text-xs">
                <span className="font-medium">{s.email}</span>
                <span className="text-[#686159]">{new Date(s.createdAt).toLocaleDateString("en-IN")}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminCustomers({
  customers,
  onRefresh,
  toast,
}: {
  customers: CustomerItem[];
  onRefresh: () => void;
  toast: (t: string, type?: "success" | "error" | "info") => void;
}) {
  const toggleRole = async (c: CustomerItem) => {
    const nextRole = c.role === "ADMIN" ? "CUSTOMER" : "ADMIN";
    const res = await fetch("/api/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, role: nextRole }),
    });
    const d = await res.json();
    if (!res.ok) {
      toast(d.error || "Unable to update role", "error");
    } else {
      toast(`Updated ${c.name} to ${nextRole}`);
      onRefresh();
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl font-medium">Customer Directory ({customers.length})</h2>
      <div className="rounded-3xl bg-[#F3EDE3]/60 border border-[#E6DDD0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#D3C7B6] text-[#686159] uppercase text-[11px] tracking-wider bg-[#F3EDE3]">
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Phone</th>
                <th className="py-3.5 px-4">Orders</th>
                <th className="py-3.5 px-4">Total Spend</th>
                <th className="py-3.5 px-4">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DDD0]">
              {customers.map((c) => {
                const spend = c.orders.reduce((s, o) => s + o.totalAmount, 0);
                return (
                  <tr key={c.id}>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold">{c.name}</p>
                      <p className="text-xs text-[#686159]">{c.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-[#686159]">{c.phone || "—"}</td>
                    <td className="py-3.5 px-4">{c.orders.length} orders</td>
                    <td className="py-3.5 px-4 font-semibold">₹{spend.toLocaleString("en-IN")}</td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => toggleRole(c)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          c.role === "ADMIN" ? "bg-[#1C1A18] text-[#FAF7F2]" : "bg-[#FAF7F2] border border-[#D3C7B6]"
                        }`}
                      >
                        {c.role}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
