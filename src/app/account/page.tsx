"use client";

import React, { Suspense, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User,
  MapPin,
  Package,
  Heart,
  RefreshCw,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
  Truck,
  Printer,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import { formatINR } from "@/lib/format";

interface AddressItem {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

interface OrderItemSummary {
  id: string;
  productName: string;
  size: string;
  colorName: string;
  image: string;
  quantity: number;
  totalPrice: number;
}

interface OrderSummary {
  id: string;
  orderNumber: string;
  totalAmount: number;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  trackingNumber: string | null;
  courierName: string | null;
  createdAt: string;
  shippingLine1: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  items: OrderItemSummary[];
}

interface ReturnItem {
  id: string;
  orderId: string;
  type: "RETURN" | "EXCHANGE";
  reason: string;
  requestedSize: string | null;
  status: string;
  adminNotes: string | null;
  createdAt: string;
  order: { orderNumber: string; totalAmount: number };
}

const ORDER_STEPS = ["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED"];

function AccountPortalContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "orders";
  const { user, authLoading, refreshAuth, logout, toast } = useStore();

  const [tab, setTab] = useState(initialTab);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<ProductCardData[]>([]);
  const [returns, setReturns] = useState<ReturnItem[]>([]);

  // Profile edit
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Add address
  const [addrForm, setAddrForm] = useState({
    fullName: "",
    phone: "",
    line1: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: true,
  });

  // Return modal
  const [returnTargetOrder, setReturnTargetOrder] = useState<OrderSummary | null>(null);
  const [returnType, setReturnType] = useState<"EXCHANGE" | "RETURN">("EXCHANGE");
  const [returnReason, setReturnReason] = useState("");
  const [requestedSize, setRequestedSize] = useState("");

  const loadAccountData = useCallback(async () => {
    if (!user) return;
    setProfileName(user.name);
    setProfilePhone(user.phone || "");

    const [ordersRes, addrRes, wishRes, retRes] = await Promise.all([
      fetch("/api/orders", { cache: "no-store" }),
      fetch("/api/addresses", { cache: "no-store" }),
      fetch("/api/wishlist", { cache: "no-store" }),
      fetch("/api/returns", { cache: "no-store" }),
    ]);

    if (ordersRes.ok) {
      const d = await ordersRes.json();
      setOrders(d.orders || []);
    }
    if (addrRes.ok) {
      const d = await addrRes.json();
      setAddresses(d.addresses || []);
    }
    if (wishRes.ok) {
      const d = await wishRes.json();
      setWishlistProducts((d.items || []).map((w: { product: ProductCardData }) => w.product));
    }
    if (retRes.ok) {
      const d = await retRes.json();
      setReturns(d.returns || []);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/account");
      return;
    }
    if (user) {
      const timer = setTimeout(() => {
        const t = searchParams.get("tab");
        if (t) setTab(t);
        void loadAccountData();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [authLoading, user, router, searchParams, loadAccountData]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profileName, phone: profilePhone }),
      });
      if (res.ok) {
        await refreshAuth();
        toast("Profile updated");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Unable to save address", "error");
      return;
    }
    setAddrForm({ fullName: "", phone: "", line1: "", city: "", state: "", pincode: "", isDefault: false });
    toast("Address saved");
    loadAccountData();
  };

  const handleDeleteAddress = async (id: string) => {
    await fetch(`/api/addresses?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    toast("Address deleted", "info");
    loadAccountData();
  };

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnTargetOrder) return;
    const res = await fetch("/api/returns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: returnTargetOrder.id,
        type: returnType,
        reason: returnReason,
        requestedSize: returnType === "EXCHANGE" ? requestedSize : null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Unable to submit request", "error");
      return;
    }
    toast("Return/Exchange request submitted");
    setReturnTargetOrder(null);
    setReturnReason("");
    setRequestedSize("");
    setTab("returns");
    loadAccountData();
  };

  if (authLoading || !user) {
    return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-[#686159]">Loading account...</div>;
  }

  const tabs = [
    { id: "orders", label: "Orders & Tracking", icon: Package },
    { id: "wishlist", label: "Wishlist", icon: Heart },
    { id: "addresses", label: "Saved Addresses", icon: MapPin },
    { id: "returns", label: "Returns & Exchanges", icon: RefreshCw },
    { id: "profile", label: "Profile", icon: User },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="border-b border-[#E6DDD0] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">
            Welcome, {user.name}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium">My Atelier Account</h1>
        </div>
        <button
          onClick={async () => {
            await logout();
            router.push("/");
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#D3C7B6] text-xs font-semibold uppercase tracking-wider hover:border-[#1C1A18] self-start sm:self-auto"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-8 border-b border-[#E6DDD0]">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
                active ? "bg-[#1C1A18] text-[#FAF7F2]" : "bg-[#F3EDE3] text-[#1C1A18] hover:bg-[#E6DDD0]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Orders & Tracking */}
      {tab === "orders" && (
        <div className="space-y-6">
          {orders.length === 0 ? (
            <div className="rounded-3xl bg-[#F3EDE3] p-12 text-center space-y-3">
              <p className="font-serif text-3xl">No orders yet</p>
              <p className="text-sm text-[#686159]">Explore our organic linen & cotton pieces to place your first order.</p>
              <Link href="/shop" className="inline-block px-6 py-3 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs uppercase tracking-widest">
                Start Shopping
              </Link>
            </div>
          ) : (
            orders.map((order) => {
              const stepIdx = ORDER_STEPS.indexOf(order.orderStatus);
              return (
                <div key={order.id} className="rounded-3xl bg-[#F3EDE3]/70 border border-[#E6DDD0] p-6 sm:p-8 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E6DDD0] pb-4">
                    <div>
                      <p className="text-xs text-[#686159]">
                        Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                      </p>
                      <h3 className="font-serif text-2xl font-medium mt-0.5">{order.orderNumber}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#D3C7B6] text-xs font-semibold">
                        {order.orderStatus}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#EEF1EC] text-[#4F624A] text-xs font-semibold">
                        {order.paymentMethod} · {order.paymentStatus}
                      </span>
                      <span className="text-base font-semibold ml-2">{formatINR(order.totalAmount)}</span>
                    </div>
                  </div>

                  {/* Live Tracking Timeline */}
                  {order.orderStatus !== "CANCELLED" && (
                    <div className="py-2">
                      <div className="grid grid-cols-5 gap-2 text-center">
                        {ORDER_STEPS.map((st, idx) => {
                          const completed = idx <= stepIdx;
                          return (
                            <div key={st} className="space-y-1.5">
                              <div
                                className={`h-1.5 rounded-full ${
                                  completed ? "bg-[#7D8E78]" : "bg-[#E6DDD0]"
                                }`}
                              />
                              <p className={`text-[10px] font-semibold uppercase tracking-wider ${completed ? "text-[#1C1A18]" : "text-[#938B81]"}`}>
                                {st}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                      {order.trackingNumber && (
                        <p className="text-xs text-[#4F624A] mt-3 flex items-center gap-1.5 font-medium">
                          <Truck className="w-3.5 h-3.5" /> {order.courierName || "Express Courier"} · Tracking:{" "}
                          <span className="font-mono">{order.trackingNumber}</span>
                        </p>
                      )}
                    </div>
                  )}

                  {/* Items */}
                  <div className="grid sm:grid-cols-2 gap-3">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 bg-[#FAF7F2] p-3 rounded-2xl border border-[#E6DDD0]">
                        <img src={item.image} alt={item.productName} className="w-12 h-16 rounded-lg object-cover" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.productName}</p>
                          <p className="text-xs text-[#686159]">
                            {item.colorName} · {item.size} · Qty {item.quantity}
                          </p>
                        </div>
                        <p className="text-xs font-semibold">{formatINR(item.totalPrice)}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
                    <p className="text-[#686159]">
                      Ship to: {order.shippingLine1}, {order.shippingCity} ({order.shippingPincode})
                    </p>
                    <div className="flex gap-2">
                      <Link
                        href={`/checkout/success?order=${encodeURIComponent(order.orderNumber)}`}
                        className="px-4 py-2 rounded-full border border-[#D3C7B6] hover:border-[#1C1A18] inline-flex items-center gap-1.5 font-medium"
                      >
                        <Printer className="w-3.5 h-3.5" /> Invoice
                      </Link>
                      {order.orderStatus === "DELIVERED" && (
                        <button
                          onClick={() => setReturnTargetOrder(order)}
                          className="px-4 py-2 rounded-full bg-[#1C1A18] text-[#FAF7F2] font-medium"
                        >
                          Request Return / Exchange
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Wishlist */}
      {tab === "wishlist" && (
        <div>
          {wishlistProducts.length === 0 ? (
            <div className="rounded-3xl bg-[#F3EDE3] p-12 text-center space-y-3">
              <p className="font-serif text-3xl">Your wishlist is empty</p>
              <p className="text-sm text-[#686159]">Tap the heart icon on any piece to save it here.</p>
              <Link href="/shop" className="inline-block px-6 py-3 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs uppercase tracking-widest">
                Explore Wardrobe
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {wishlistProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Saved Addresses */}
      {tab === "addresses" && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-serif text-2xl font-medium">Saved Delivery Addresses</h2>
            {addresses.length === 0 ? (
              <p className="text-sm text-[#686159]">No saved addresses yet.</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div key={addr.id} className="p-5 rounded-2xl bg-[#F3EDE3] border border-[#E6DDD0] space-y-1.5 relative">
                    {addr.isDefault && (
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-[10px] uppercase tracking-wider mb-1">
                        Default
                      </span>
                    )}
                    <p className="font-semibold text-sm">{addr.fullName}</p>
                    <p className="text-xs text-[#686159]">{addr.line1}</p>
                    <p className="text-xs text-[#686159]">
                      {addr.city}, {addr.state} — {addr.pincode}
                    </p>
                    <p className="text-xs text-[#686159]">Phone: {addr.phone}</p>
                    <button
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="absolute top-4 right-4 text-[#938B81] hover:text-[#B8735B]"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleAddAddress} className="p-6 rounded-3xl bg-[#F3EDE3] border border-[#E6DDD0] space-y-3.5">
              <h3 className="font-serif text-2xl flex items-center gap-2">
                <Plus className="w-4 h-4" /> Add New Address
              </h3>
              <input
                required
                placeholder="Full Name"
                value={addrForm.fullName}
                onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
              />
              <input
                required
                maxLength={10}
                placeholder="10-digit Mobile Number"
                value={addrForm.phone}
                onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value.replace(/\D/g, "") })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
              />
              <input
                required
                placeholder="Address Line 1"
                value={addrForm.line1}
                onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  required
                  placeholder="City"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
                />
                <input
                  required
                  placeholder="State"
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
                />
                <input
                  required
                  maxLength={6}
                  placeholder="PIN"
                  value={addrForm.pincode}
                  onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value.replace(/\D/g, "") })}
                  className="px-3 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-[#686159]">
                <input
                  type="checkbox"
                  checked={addrForm.isDefault}
                  onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
                />
                Set as default delivery address
              </label>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-widest"
              >
                Save Address
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Returns & Exchanges */}
      {tab === "returns" && (
        <div className="space-y-4">
          <h2 className="font-serif text-2xl font-medium">Return & Exchange Requests</h2>
          {returns.length === 0 ? (
            <p className="text-sm text-[#686159]">No return or exchange requests filed.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {returns.map((ret) => (
                <div key={ret.id} className="p-5 rounded-2xl bg-[#F3EDE3] border border-[#E6DDD0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm">{ret.order.orderNumber} · {ret.type}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EEF1EC] text-[#4F624A] text-xs font-semibold">
                      {ret.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#686159]">Reason: {ret.reason}</p>
                  {ret.requestedSize && <p className="text-xs">Requested Size: <strong>{ret.requestedSize}</strong></p>}
                  {ret.adminNotes && (
                    <p className="text-xs text-[#4F624A] flex items-center gap-1.5 pt-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {ret.adminNotes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Profile */}
      {tab === "profile" && (
        <form onSubmit={handleSaveProfile} className="max-w-lg rounded-3xl bg-[#F3EDE3] border border-[#E6DDD0] p-7 space-y-4">
          <h2 className="font-serif text-2xl font-medium">Profile Details</h2>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">Full Name</label>
            <input
              required
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">Email Address</label>
            <input
              disabled
              value={user.email}
              className="w-full px-4 py-3 rounded-xl bg-[#E6DDD0]/60 border border-[#D3C7B6] text-sm text-[#686159]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">Phone Number</label>
            <input
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-7 py-3 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-widest"
          >
            {savingProfile ? "Saving..." : "Save Changes"}
          </button>
        </form>
      )}

      {/* Return/Exchange Request Modal */}
      {returnTargetOrder && (
        <div className="fixed inset-0 z-50 bg-[#1C1A18]/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReturn}
            className="bg-[#FAF7F2] border border-[#E6DDD0] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-serif text-2xl">Return or Exchange · {returnTargetOrder.orderNumber}</h3>
            <div className="flex gap-2">
              {(["EXCHANGE", "RETURN"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setReturnType(t)}
                  className={`flex-1 py-2 rounded-full text-xs font-semibold uppercase tracking-wider border ${
                    returnType === t ? "bg-[#1C1A18] text-[#FAF7F2] border-[#1C1A18]" : "border-[#D3C7B6]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            {returnType === "EXCHANGE" && (
              <input
                required
                placeholder="Requested New Size (e.g. 4-5Y)"
                value={requestedSize}
                onChange={(e) => setRequestedSize(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F3EDE3] border border-[#D3C7B6] text-sm"
              />
            )}
            <textarea
              required
              rows={3}
              placeholder="Tell us the reason (e.g. sizing up, fabric preference)..."
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F3EDE3] border border-[#D3C7B6] text-sm"
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setReturnTargetOrder(null)}
                className="flex-1 py-2.5 rounded-full border border-[#D3C7B6] text-xs font-semibold uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase"
              >
                Submit Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm">Loading account portal...</div>}>
      <AccountPortalContent />
    </Suspense>
  );
}
