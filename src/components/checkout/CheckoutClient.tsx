"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  CreditCard,
  Smartphone,
  Building2,
  Banknote,
  Lock,
  MapPin,
  Tag,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { calculateShipping, formatINR } from "@/lib/format";

interface SavedAddress {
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

interface BuyNowSummary {
  productId: string;
  variantId: string;
  quantity: number;
  name: string;
  size: string;
  colorName: string;
  image: string;
  unitPrice: number;
}

const PAYMENT_OPTIONS = [
  { id: "RAZORPAY", label: "Razorpay All-in-One", sub: "UPI, Cards, Wallets & NetBanking", icon: ShieldCheck },
  { id: "UPI", label: "UPI (GPay / PhonePe / Paytm)", sub: "Instant zero-fee UPI approval", icon: Smartphone },
  { id: "CARD", label: "Credit / Debit Card", sub: "Visa, Mastercard, RuPay & Amex", icon: CreditCard },
  { id: "NETBANKING", label: "Net Banking", sub: "All major Indian banks supported", icon: Building2 },
  { id: "COD", label: "Cash on Delivery (COD)", sub: "Pay in cash or UPI at your doorstep", icon: Banknote },
] as const;

export function CheckoutClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    user,
    cartItems,
    subtotal: cartSubtotal,
    coupon,
    discountAmount: cartDiscount,
    applyCoupon,
    removeCoupon,
    refreshCart,
    toast,
  } = useStore();

  const isBuyNow = searchParams.get("buyNow") === "1";
  const buyNowProductId = searchParams.get("productId") || "";
  const buyNowVariantId = searchParams.get("variantId") || "";
  const buyNowQty = Math.max(1, Number(searchParams.get("qty") || 1));

  const [buyNowItem, setBuyNowItem] = useState<BuyNowSummary | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "UPI" | "CARD" | "NETBANKING" | "COD">("RAZORPAY");

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Razorpay Sandbox Modal state
  const [rzpPending, setRzpPending] = useState<{
    orderId: string;
    orderNumber: string;
    razorpayOrderId: string;
    amountPaise: number;
    mode: "live" | "test";
  } | null>(null);
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  // Prefill user details & addresses
  useEffect(() => {
    if (!user) return;
    const currentUser = user;
    let cancelled = false;
    async function prefill() {
      const addrs: SavedAddress[] = await fetch("/api/addresses")
        .then((r) => (r.ok ? r.json() : { addresses: [] }))
        .then((data) => data.addresses || [])
        .catch(() => []);
      if (cancelled) return;
      setSavedAddresses(addrs);
      const def = addrs.find((a) => a.isDefault) || addrs[0];
      if (def) {
        setFullName(def.fullName);
        setPhone(def.phone);
        setEmail((prev) => prev || currentUser.email);
        setLine1(def.line1);
        setLine2(def.line2 || "");
        setCity(def.city);
        setStateName(def.state);
        setPincode(def.pincode);
      } else {
        setFullName((prev) => prev || currentUser.name);
        setEmail((prev) => prev || currentUser.email);
        if (currentUser.phone) {
          setPhone((prev) => prev || currentUser.phone!.replace(/\D/g, "").slice(-10));
        }
      }
    }
    void prefill();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Load Buy Now item if present
  useEffect(() => {
    if (!isBuyNow || !buyNowProductId || !buyNowVariantId) return;
    fetch(`/api/products?limit=48`)
      .then((r) => r.json())
      .then((data) => {
        const found = (data.products || []).find((p: { id: string }) => p.id === buyNowProductId);
        if (!found) return;
        const variant = found.variants.find((v: { id: string }) => v.id === buyNowVariantId);
        if (!variant) return;
        setBuyNowItem({
          productId: found.id,
          variantId: variant.id,
          quantity: buyNowQty,
          name: found.name,
          size: variant.size,
          colorName: variant.colorName,
          image: found.images[0]?.url || "/images/collection-essentials.jpg",
          unitPrice: variant.priceOverride ?? found.price,
        });
      })
      .catch(() => {});
  }, [isBuyNow, buyNowProductId, buyNowVariantId, buyNowQty]);

  const itemsToDisplay =
    isBuyNow && buyNowItem
      ? [
          {
            id: "buy-now",
            name: buyNowItem.name,
            size: buyNowItem.size,
            colorName: buyNowItem.colorName,
            image: buyNowItem.image,
            quantity: buyNowItem.quantity,
            unitPrice: buyNowItem.unitPrice,
          },
        ]
      : cartItems.map((ci) => ({
          id: ci.id,
          name: ci.product.name,
          size: ci.variant.size,
          colorName: ci.variant.colorName,
          image: ci.product.images[0]?.url || "/images/collection-essentials.jpg",
          quantity: ci.quantity,
          unitPrice: ci.variant.priceOverride ?? ci.product.price,
        }));

  const subtotal = isBuyNow && buyNowItem ? buyNowItem.unitPrice * buyNowItem.quantity : cartSubtotal;
  const discountAmount = (() => {
    if (!coupon || subtotal <= 0) return 0;
    if (isBuyNow) {
      return coupon.discountType === "PERCENTAGE"
        ? Math.round((subtotal * coupon.discountValue) / 100)
        : Math.min(coupon.discountValue, subtotal);
    }
    return cartDiscount;
  })();
  const shippingAmount = calculateShipping(Math.max(0, subtotal - discountAmount));
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingAmount);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    if (!couponInput.trim()) return;
    const res = await applyCoupon(couponInput);
    if (!res.ok) setCouponError(res.error || "Invalid coupon");
    else setCouponInput("");
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: fullName,
          customerPhone: phone.replace(/\D/g, "").slice(-10),
          customerEmail: email,
          shippingLine1: line1,
          shippingLine2: line2,
          shippingCity: city,
          shippingState: stateName,
          shippingPincode: pincode,
          paymentMethod,
          couponCode: coupon?.code || null,
          notes,
          ...(isBuyNow && buyNowItem
            ? {
                buyNowItem: {
                  productId: buyNowItem.productId,
                  variantId: buyNowItem.variantId,
                  quantity: buyNowItem.quantity,
                },
              }
            : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to place order. Please review your details.");
        return;
      }

      if (paymentMethod === "COD" || !data.razorpayOrder) {
        removeCoupon();
        await refreshCart();
        router.push(`/checkout/success?order=${encodeURIComponent(data.order.orderNumber)}`);
        return;
      }

      // Trigger Razorpay verification modal
      setRzpPending({
        orderId: data.order.id,
        orderNumber: data.order.orderNumber,
        razorpayOrderId: data.razorpayOrder.id,
        amountPaise: data.razorpayOrder.amount,
        mode: data.razorpayOrder.mode,
      });
    } catch {
      setError("Network error occurred while placing order.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteTestPayment = async () => {
    if (!rzpPending) return;
    setVerifyingPayment(true);
    setError("");
    try {
      // 1. Authorize sandbox payment & receive cryptographic signature
      const authRes = await fetch("/api/payments/test-authorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ razorpayOrderId: rzpPending.razorpayOrderId }),
      });
      const authData = await authRes.json();
      if (!authRes.ok) {
        setError(authData.error || "Payment authorization failed");
        return;
      }

      // 2. Verify HMAC SHA-256 signature strictly on the backend
      const verifyRes = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: rzpPending.orderId,
          razorpayOrderId: authData.razorpayOrderId,
          razorpayPaymentId: authData.razorpayPaymentId,
          razorpaySignature: authData.razorpaySignature,
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) {
        setError(verifyData.error || "Backend payment verification failed");
        return;
      }

      removeCoupon();
      await refreshCart();
      toast("Payment verified & order confirmed!");
      router.push(`/checkout/success?order=${encodeURIComponent(rzpPending.orderNumber)}`);
    } catch {
      setError("Payment verification failed due to a network error.");
    } finally {
      setVerifyingPayment(false);
    }
  };

  if (itemsToDisplay.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
        <h1 className="font-serif text-4xl">Your bag is empty</h1>
        <p className="text-sm text-[#686159]">Add items to your bag before proceeding to checkout.</p>
        <Link
          href="/shop"
          className="inline-block px-7 py-3 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em]"
        >
          Shop Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="border-b border-[#E6DDD0] pb-6 mb-8 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B8735B] mb-1">
            256-Bit Encrypted Checkout
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium">Checkout</h1>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs text-[#4F624A] font-medium">
          <Lock className="w-4 h-4" /> Secured by Razorpay HMAC Verification
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-12 gap-10">
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7 space-y-8">
          {/* Saved Address Quick Fill */}
          {savedAddresses.length > 0 && (
            <div className="p-5 rounded-2xl bg-[#F3EDE3] border border-[#E6DDD0] space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#686159] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#B8735B]" /> Use a Saved Address
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      setFullName(addr.fullName);
                      setPhone(addr.phone);
                      setLine1(addr.line1);
                      setLine2(addr.line2 || "");
                      setCity(addr.city);
                      setStateName(addr.state);
                      setPincode(addr.pincode);
                    }}
                    className={`text-left p-3.5 rounded-xl border text-xs transition-all ${
                      line1 === addr.line1 && pincode === addr.pincode
                        ? "border-[#1C1A18] bg-[#FAF7F2] font-medium"
                        : "border-[#D3C7B6] bg-[#FAF7F2]/60 hover:border-[#1C1A18]"
                    }`}
                  >
                    <p className="font-semibold text-[#1C1A18]">{addr.fullName}</p>
                    <p className="text-[#686159] mt-0.5">{addr.line1}</p>
                    <p className="text-[#686159]">
                      {addr.city}, {addr.state} — {addr.pincode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Customer & Shipping Form */}
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-medium">1. Delivery Details</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ananya Sharma"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm focus:outline-none focus:border-[#1C1A18]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
                  Mobile Number (10 digits) *
                </label>
                <input
                  required
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="9811277890"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm focus:outline-none focus:border-[#1C1A18]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
                Email Address *
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm focus:outline-none focus:border-[#1C1A18]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
                Shipping Address *
              </label>
              <input
                required
                type="text"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="House / Flat No., Building, Street"
                className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm focus:outline-none focus:border-[#1C1A18]"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
                  City *
                </label>
                <input
                  required
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Mumbai"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm focus:outline-none focus:border-[#1C1A18]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
                  State *
                </label>
                <input
                  required
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Maharashtra"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm focus:outline-none focus:border-[#1C1A18]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
                  PIN Code *
                </label>
                <input
                  required
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                  placeholder="400050"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm focus:outline-none focus:border-[#1C1A18]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
                Gift Note or Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Happy Birthday note or leave with security"
                className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm focus:outline-none focus:border-[#1C1A18]"
              />
            </div>
          </div>

          {/* Payment Options */}
          <div className="space-y-4 pt-4 border-t border-[#E6DDD0]">
            <h2 className="font-serif text-2xl font-medium">2. Payment Method</h2>
            <div className="space-y-2.5">
              {PAYMENT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${
                      active
                        ? "border-[#1C1A18] bg-[#F3EDE3] shadow-xs"
                        : "border-[#E6DDD0] bg-[#FAF7F2] hover:border-[#D3C7B6]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.id}
                      checked={active}
                      onChange={() => setPaymentMethod(opt.id)}
                      className="accent-[#1C1A18]"
                    />
                    <div className="w-10 h-10 rounded-full bg-[#FAF7F2] border border-[#E6DDD0] flex items-center justify-center shrink-0">
                      <Icon className="w-4.5 h-4.5 text-[#1C1A18]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{opt.label}</p>
                      <p className="text-xs text-[#686159]">{opt.sub}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-[#F5EBE7] border border-[#B8735B] text-sm text-[#7A3520]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#3A3530] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Creating Secure Order...
              </>
            ) : paymentMethod === "COD" ? (
              `Place COD Order · ${formatINR(totalAmount)}`
            ) : (
              `Pay Securely · ${formatINR(totalAmount)}`
            )}
          </button>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl bg-[#F3EDE3] border border-[#E6DDD0] p-6 sm:p-8 space-y-5 sticky top-24">
            <h2 className="font-serif text-2xl font-medium border-b border-[#D3C7B6] pb-3">
              Order Summary ({itemsToDisplay.reduce((s, i) => s + i.quantity, 0)} items)
            </h2>

            <div className="space-y-4 max-h-[340px] overflow-y-auto pr-1">
              {itemsToDisplay.map((item) => (
                <div key={item.id} className="flex gap-3.5 items-center">
                  <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#FAF7F2] shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <p className="text-xs text-[#686159]">
                      {item.colorName} · Size {item.size} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">{formatINR(item.unitPrice * item.quantity)}</p>
                </div>
              ))}
            </div>

            {/* Coupon */}
            {!coupon ? (
              <div className="pt-2 border-t border-[#D3C7B6]/70 space-y-1.5">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#686159] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code (WELCOME10)"
                      className="w-full pl-9 pr-3 py-2 rounded-full bg-[#FAF7F2] border border-[#D3C7B6] text-xs uppercase"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-medium"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <p className="text-xs text-[#B8735B]">{couponError}</p>}
              </div>
            ) : (
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#EEF1EC] text-xs">
                <span>
                  Coupon <strong>{coupon.code}</strong> (-{formatINR(discountAmount)})
                </span>
                <button type="button" onClick={removeCoupon} className="underline text-[#686159]">
                  Remove
                </button>
              </div>
            )}

            <div className="space-y-2 text-sm pt-2 border-t border-[#D3C7B6]">
              <div className="flex justify-between text-[#686159]">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#4F624A] font-medium">
                  <span>Discount</span>
                  <span>-{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#686159]">
                <span>Express Shipping</span>
                <span>{shippingAmount === 0 ? "Complimentary" : formatINR(shippingAmount)}</span>
              </div>
              <div className="flex justify-between text-lg font-semibold pt-2 border-t border-[#D3C7B6]">
                <span>Total Payable</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Razorpay Cryptographic Verification Checkout Sheet */}
      {rzpPending && (
        <div className="fixed inset-0 z-50 bg-[#1C1A18]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF7F2] border border-[#E6DDD0] rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="bg-[#1C1A18] text-[#FAF7F2] px-6 py-5 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#C9A49A]">Razorpay Trusted Checkout</p>
                <p className="font-serif text-2xl mt-0.5">LOOMCUB Atelier</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#D3C7B6]">Payable</p>
                <p className="text-lg font-semibold">{formatINR(rzpPending.amountPaise / 100)}</p>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="p-4 rounded-2xl bg-[#F3EDE3] border border-[#E6DDD0] space-y-1 text-xs">
                <p className="font-semibold text-[#1C1A18]">Order Ref: {rzpPending.orderNumber}</p>
                <p className="text-[#686159]">Razorpay Order ID: {rzpPending.razorpayOrderId}</p>
                <p className="text-[#686159]">Method: {paymentMethod}</p>
              </div>

              <div className="flex items-start gap-2.5 text-xs text-[#4F624A] bg-[#EEF1EC] p-3.5 rounded-xl">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Authorizing will generate a cryptographic payment signature and verify it via HMAC SHA-256 on LOOMCUB&apos;s backend before confirming your order.
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setRzpPending(null)}
                  disabled={verifyingPayment}
                  className="flex-1 py-3 rounded-full border border-[#D3C7B6] text-xs font-semibold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCompleteTestPayment}
                  disabled={verifyingPayment}
                  className="flex-2 py-3 px-6 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2"
                >
                  {verifyingPayment ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Verifying Signature...
                    </>
                  ) : (
                    `Authorize & Pay ${formatINR(rzpPending.amountPaise / 100)}`
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
