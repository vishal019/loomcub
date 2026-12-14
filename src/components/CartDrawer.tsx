"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingBag, Truck, Tag, ArrowRight } from "lucide-react";
import { useStore } from "./StoreProvider";
import { FREE_SHIPPING_THRESHOLD, formatINR } from "@/lib/format";

export function CartDrawer() {
  const {
    cartOpen,
    setCartOpen,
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
  const progressPct = Math.min(100, Math.round((Math.max(0, subtotal - discountAmount) / FREE_SHIPPING_THRESHOLD) * 100));

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    if (!couponCode.trim()) return;
    const res = await applyCoupon(couponCode);
    if (!res.ok) {
      setCouponError(res.error || "Invalid coupon");
    } else {
      setCouponCode("");
    }
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-[#1C1A18]/45 backdrop-blur-xs z-50"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[#FAF7F2] z-50 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#E6DDD0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5" />
                <h2 className="font-serif text-2xl font-medium">Your Shopping Bag</h2>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="p-2 rounded-full hover:bg-[#F3EDE3] transition-colors"
                aria-label="Close shopping bag"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            <div className="px-6 py-3 bg-[#F3EDE3] border-b border-[#E6DDD0]">
              <div className="flex items-center gap-2 text-xs text-[#1C1A18] mb-2">
                <Truck className="w-4 h-4 text-[#7D8E78] shrink-0" />
                {freeShippingRemaining === 0 && subtotal > 0 ? (
                  <span className="font-medium">You&apos;ve unlocked complimentary express shipping!</span>
                ) : (
                  <span>
                    Add <strong className="font-semibold">{formatINR(freeShippingRemaining)}</strong> more for free express shipping
                  </span>
                )}
              </div>
              <div className="h-1.5 bg-[#E6DDD0] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#7D8E78] transition-all duration-500 rounded-full"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#F3EDE3] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-[#686159]" />
                  </div>
                  <p className="font-serif text-2xl mb-1">Your bag is empty</p>
                  <p className="text-sm text-[#686159] max-w-xs mb-6">
                    Explore breathable organic linen and soft cotton essentials curated for little adventures.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCartOpen(false)}
                    className="px-6 py-3 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.15em] hover:bg-[#3A3530] transition-colors"
                  >
                    Explore Collection
                  </Link>
                </div>
              ) : (
                cartItems.map((item) => {
                  const unitPrice = item.variant.priceOverride ?? item.product.price;
                  return (
                    <div key={item.id} className="flex gap-4 pb-5 border-b border-[#E6DDD0]/80">
                      <Link
                        href={`/product/${item.product.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="w-20 h-26 rounded-xl overflow-hidden bg-[#F3EDE3] shrink-0"
                      >
                        <img
                          src={item.product.images[0]?.url || "/images/collection-essentials.jpg"}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/product/${item.product.slug}`}
                              onClick={() => setCartOpen(false)}
                              className="text-sm font-medium leading-snug hover:text-[#B8735B] line-clamp-2"
                            >
                              {item.product.name}
                            </Link>
                            <button
                              onClick={() => removeCartItem(item.id)}
                              className="text-[#938B81] hover:text-[#B8735B] p-1"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-xs text-[#686159]">
                            <span className="inline-flex items-center gap-1">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-[#1C1A18]/20"
                                style={{ backgroundColor: item.variant.colorHex }}
                              />
                              {item.variant.colorName}
                            </span>
                            <span>·</span>
                            <span>Size {item.variant.size}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center border border-[#D3C7B6] rounded-full bg-white/60">
                            <button
                              onClick={() =>
                                item.quantity > 1
                                  ? updateCartItem(item.id, { quantity: item.quantity - 1 })
                                  : removeCartItem(item.id)
                              }
                              className="p-1.5 hover:bg-[#F3EDE3] rounded-l-full"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                            <button
                              onClick={() => updateCartItem(item.id, { quantity: item.quantity + 1 })}
                              className="p-1.5 hover:bg-[#F3EDE3] rounded-r-full"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <p className="text-sm font-semibold">{formatINR(unitPrice * item.quantity)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Totals & Checkout */}
            {cartItems.length > 0 && (
              <div className="border-t border-[#E6DDD0] bg-[#F3EDE3]/70 px-6 py-5 space-y-4">
                {!coupon ? (
                  <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="w-3.5 h-3.5 text-[#686159] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="Promo code (e.g. WELCOME10)"
                          className="w-full pl-8 pr-3 py-2 rounded-full bg-[#FAF7F2] border border-[#D3C7B6] text-xs uppercase focus:outline-none focus:border-[#1C1A18]"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-medium hover:bg-[#3A3530]"
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && <p className="text-[11px] text-[#B8735B] pl-2">{couponError}</p>}
                  </form>
                ) : (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#EEF1EC] border border-[#7D8E78]/30 text-xs">
                    <span>
                      Code <strong>{coupon.code}</strong> applied (-{formatINR(discountAmount)})
                    </span>
                    <button onClick={removeCoupon} className="text-[#686159] hover:text-[#1C1A18] underline">
                      Remove
                    </button>
                  </div>
                )}

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#686159]">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#7D8E78] font-medium">
                      <span>Discount</span>
                      <span>-{formatINR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#686159]">
                    <span>Express Shipping</span>
                    <span>{shippingFee === 0 ? "Complimentary" : formatINR(shippingFee)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-base pt-2 border-t border-[#D3C7B6]">
                    <span>Total Payable</span>
                    <span>{formatINR(totalAmount)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={() => setCartOpen(false)}
                    className="py-3 rounded-full border border-[#1C1A18] text-center text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#E6DDD0]/60 transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="py-3 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-center text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#3A3530] transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    Checkout <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
