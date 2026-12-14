"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Trash2, Plus, Minus, Tag, ArrowRight, Truck } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { FREE_SHIPPING_THRESHOLD, formatINR } from "@/lib/format";

export default function CartPage() {
  const {
    cartItems,
    subtotal,
    shippingFee,
    coupon,
    discountAmount,
    totalAmount,
    updateCartItem,
    removeCartItem,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState("");

  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - Math.max(0, subtotal - discountAmount));

  const handleCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    if (!couponCode.trim()) return;
    const res = await applyCoupon(couponCode);
    if (!res.ok) {
      setCouponError(res.error || "Invalid coupon code");
    } else {
      setCouponCode("");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="border-b border-[#E6DDD0] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B8735B] mb-1">
            LOOMCUB Atelier Bag
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium">Shopping Bag</h1>
        </div>
        <Link href="/shop" className="text-xs font-semibold uppercase tracking-[0.16em] underline underline-offset-4">
          Continue Shopping
        </Link>
      </div>

      {cartItems.length === 0 ? (
        <div className="rounded-3xl bg-[#F3EDE3] border border-[#E6DDD0] p-12 sm:p-16 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#FAF7F2] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7 text-[#686159]" />
          </div>
          <h2 className="font-serif text-3xl">Your shopping bag is empty</h2>
          <p className="text-sm text-[#686159] max-w-md mx-auto">
            Discover small-batch linen shirts, embroidered dresses, and organic essentials made for gentle movement.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em]"
          >
            Browse Collection <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-10">
          {/* Cart Items Table */}
          <div className="lg:col-span-8 space-y-5">
            <div className="p-4 rounded-2xl bg-[#EEF1EC] border border-[#7D8E78]/30 flex items-center gap-2.5 text-xs sm:text-sm">
              <Truck className="w-4 h-4 text-[#7D8E78] shrink-0" />
              {freeShippingRemaining === 0 ? (
                <span className="font-medium text-[#1C1A18]">
                  Complimentary express shipping unlocked on your order!
                </span>
              ) : (
                <span>
                  Add <strong>{formatINR(freeShippingRemaining)}</strong> more for complimentary express shipping.
                </span>
              )}
            </div>

            <div className="divide-y divide-[#E6DDD0] border-y border-[#E6DDD0]">
              {cartItems.map((item) => {
                const unitPrice = item.variant.priceOverride ?? item.product.price;
                return (
                  <div key={item.id} className="py-6 flex gap-4 sm:gap-6">
                    <Link
                      href={`/product/${item.product.slug}`}
                      className="w-24 h-32 sm:w-28 sm:h-36 rounded-2xl overflow-hidden bg-[#F3EDE3] shrink-0"
                    >
                      <img
                        src={item.product.images[0]?.url || "/images/collection-essentials.jpg"}
                        alt={item.product.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </Link>

                    <div className="flex-1 flex flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link
                            href={`/product/${item.product.slug}`}
                            className="font-serif text-xl sm:text-2xl font-medium hover:text-[#B8735B]"
                          >
                            {item.product.name}
                          </Link>
                          <p className="text-xs text-[#686159] mt-1">
                            Unit Price: {formatINR(unitPrice)}
                          </p>
                        </div>
                        <button
                          onClick={() => removeCartItem(item.id)}
                          className="text-[#938B81] hover:text-[#B8735B] p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4">
                        {/* Variant Switcher */}
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-[#686159]">Variant:</label>
                          <select
                            value={item.variantId}
                            onChange={(e) => updateCartItem(item.id, { variantId: e.target.value })}
                            className="px-3 py-1.5 rounded-full bg-[#F3EDE3] border border-[#D3C7B6] text-xs font-medium focus:outline-none"
                          >
                            {item.product.variants
                              .filter((v) => v.stock > 0 || v.id === item.variantId)
                              .map((v) => (
                                <option key={v.id} value={v.id}>
                                  {v.colorName} · {v.size}
                                </option>
                              ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-5">
                          <div className="inline-flex items-center border border-[#D3C7B6] rounded-full">
                            <button
                              onClick={() =>
                                item.quantity > 1
                                  ? updateCartItem(item.id, { quantity: item.quantity - 1 })
                                  : removeCartItem(item.id)
                              }
                              className="p-2 hover:bg-[#F3EDE3] rounded-l-full"
                              aria-label="Decrease"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                            <button
                              onClick={() => updateCartItem(item.id, { quantity: item.quantity + 1 })}
                              className="p-2 hover:bg-[#F3EDE3] rounded-r-full"
                              aria-label="Increase"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <p className="text-base font-semibold min-w-[76px] text-right">
                            {formatINR(unitPrice * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary Column */}
          <div className="lg:col-span-4">
            <div className="rounded-3xl bg-[#F3EDE3] border border-[#E6DDD0] p-6 sm:p-7 space-y-5 sticky top-24">
              <h2 className="font-serif text-2xl font-medium border-b border-[#D3C7B6] pb-3">
                Order Summary
              </h2>

              {!coupon ? (
                <form onSubmit={handleCoupon} className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-[0.14em] text-[#686159] block">
                    Apply Promo Code
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-[#686159] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="WELCOME10 / LITTLE20"
                        className="w-full pl-9 pr-3 py-2.5 rounded-full bg-[#FAF7F2] border border-[#D3C7B6] text-xs uppercase focus:outline-none focus:border-[#1C1A18]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && <p className="text-xs text-[#B8735B]">{couponError}</p>}
                  <p className="text-[11px] text-[#686159]">Try: WELCOME10 (10% off) · LOOM300 (₹300 off)</p>
                </form>
              ) : (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#EEF1EC] border border-[#7D8E78]/30 text-xs">
                  <span>
                    <strong>{coupon.code}</strong> ({coupon.description})
                  </span>
                  <button onClick={removeCoupon} className="underline text-[#686159]">
                    Remove
                  </button>
                </div>
              )}

              <div className="space-y-2.5 text-sm pt-2">
                <div className="flex justify-between text-[#686159]">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#4F624A] font-medium">
                    <span>Promo Discount</span>
                    <span>-{formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#686159]">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? "Complimentary" : formatINR(shippingFee)}</span>
                </div>
                <div className="flex justify-between text-lg font-semibold pt-3 border-t border-[#D3C7B6]">
                  <span>Total Payable</span>
                  <span>{formatINR(totalAmount)}</span>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <Link
                  href="/checkout"
                  className="w-full py-3.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#3A3530] transition-colors flex items-center justify-center gap-2"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/shop"
                  className="w-full py-3 rounded-full border border-[#1C1A18] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#E6DDD0]/60 transition-colors flex items-center justify-center"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
