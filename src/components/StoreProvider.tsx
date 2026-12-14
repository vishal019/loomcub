"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { calculateShipping } from "@/lib/format";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: "CUSTOMER" | "ADMIN";
}

export interface CartItemView {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    compareAtPrice: number | null;
    images: { url: string; alt: string }[];
    variants: {
      id: string;
      size: string;
      colorName: string;
      colorHex: string;
      stock: number;
      priceOverride: number | null;
    }[];
  };
  variant: {
    id: string;
    size: string;
    colorName: string;
    colorHex: string;
    sku: string;
    stock: number;
    priceOverride: number | null;
  };
}

export interface AppliedCoupon {
  code: string;
  description: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  discountAmount: number;
}

interface ToastMessage {
  id: string;
  text: string;
  type: "success" | "error" | "info";
}

interface StoreContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;

  cartItems: CartItemView[];
  cartCount: number;
  subtotal: number;
  shippingFee: number;
  coupon: AppliedCoupon | null;
  discountAmount: number;
  totalAmount: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  refreshCart: () => Promise<void>;
  addToCart: (productId: string, variantId: string, quantity?: number, openDrawer?: boolean) => Promise<boolean>;
  updateCartItem: (itemId: string, updates: { quantity?: number; variantId?: string }) => Promise<void>;
  removeCartItem: (itemId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removeCoupon: () => void;

  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  refreshWishlist: () => Promise<void>;

  toast: (text: string, type?: "success" | "error" | "info") => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cartItems, setCartItems] = useState<CartItemView[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((text: string, type: "success" | "error" | "info" = "success") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCartItems(data.items ?? []);
      }
    } catch {
      // ignore transient network errors
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch("/api/wishlist", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setWishlistIds((data.items ?? []).map((i: { productId: string }) => i.productId));
      } else {
        // Fallback local guest wishlist
        const stored = localStorage.getItem("loomcub_wishlist");
        if (stored) setWishlistIds(JSON.parse(stored));
      }
    } catch {
      const stored = localStorage.getItem("loomcub_wishlist");
      if (stored) setWishlistIds(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      await Promise.all([refreshAuth(), refreshCart(), refreshWishlist()]);
      if (cancelled) return;
      const savedCoupon = localStorage.getItem("loomcub_coupon");
      if (savedCoupon) {
        try {
          setCoupon(JSON.parse(savedCoupon));
        } catch {
          localStorage.removeItem("loomcub_coupon");
        }
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [refreshAuth, refreshCart, refreshWishlist]);

  const subtotal = cartItems.reduce((sum, item) => {
    const unit = item.variant.priceOverride ?? item.product.price;
    return sum + unit * item.quantity;
  }, 0);

  // Re-evaluate coupon discount dynamically when subtotal changes
  const discountAmount = (() => {
    if (!coupon || subtotal <= 0) return 0;
    if (coupon.discountType === "PERCENTAGE") {
      return Math.min(Math.round((subtotal * coupon.discountValue) / 100), coupon.discountAmount || subtotal);
    }
    return Math.min(coupon.discountValue, subtotal);
  })();

  const shippingFee = calculateShipping(Math.max(0, subtotal - discountAmount));
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const addToCart = async (
    productId: string,
    variantId: string,
    quantity = 1,
    openDrawer = true
  ): Promise<boolean> => {
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, variantId, quantity }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Unable to add item to bag", "error");
        return false;
      }
      setCartItems(data.items ?? []);
      if (openDrawer) setCartOpen(true);
      toast("Added to your shopping bag");
      return true;
    } catch {
      toast("Network error while adding to bag", "error");
      return false;
    }
  };

  const updateCartItem = async (itemId: string, updates: { quantity?: number; variantId?: string }) => {
    try {
      const res = await fetch(`/api/cart/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Unable to update bag", "error");
        return;
      }
      setCartItems(data.items ?? []);
    } catch {
      toast("Error updating shopping bag", "error");
    }
  };

  const removeCartItem = async (itemId: string) => {
    try {
      const res = await fetch(`/api/cart/${itemId}`, { method: "DELETE" });
      if (res.ok) {
        const data = await res.json();
        setCartItems(data.items ?? []);
        toast("Removed from bag", "info");
      }
    } catch {
      toast("Unable to remove item", "error");
    }
  };

  const applyCoupon = async (code: string) => {
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim().toUpperCase(), subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || "Invalid coupon code" };
      }
      const nextCoupon: AppliedCoupon = {
        code: data.coupon.code,
        description: data.coupon.description,
        discountType: data.coupon.discountType,
        discountValue: data.coupon.discountValue,
        discountAmount: data.discountAmount,
      };
      setCoupon(nextCoupon);
      localStorage.setItem("loomcub_coupon", JSON.stringify(nextCoupon));
      toast(`Coupon ${nextCoupon.code} applied!`);
      return { ok: true };
    } catch {
      return { ok: false, error: "Could not validate coupon" };
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    localStorage.removeItem("loomcub_coupon");
    toast("Coupon removed", "info");
  };

  const toggleWishlist = async (productId: string) => {
    if (user) {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (res.ok) {
        const data = await res.json();
        setWishlistIds((data.items ?? []).map((i: { productId: string }) => i.productId));
        toast(data.added ? "Saved to your wishlist" : "Removed from wishlist", "info");
      }
    } else {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        localStorage.setItem("loomcub_wishlist", JSON.stringify(next));
        toast(exists ? "Removed from wishlist" : "Saved to wishlist", "info");
        return next;
      });
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setWishlistIds([]);
    await refreshCart();
    toast("Signed out", "info");
  };

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        refreshAuth,
        logout,
        cartItems,
        cartCount,
        subtotal,
        shippingFee,
        coupon,
        discountAmount,
        totalAmount,
        cartOpen,
        setCartOpen,
        refreshCart,
        addToCart,
        updateCartItem,
        removeCartItem,
        applyCoupon,
        removeCoupon,
        wishlistIds,
        toggleWishlist,
        refreshWishlist,
        toast,
      }}
    >
      {children}

      {/* Floating Editorial Toast Stack */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-3 rounded-xl shadow-lg border text-sm font-medium backdrop-blur-md transition-all ${
              t.type === "error"
                ? "bg-[#3B1D19]/95 text-[#FAF7F2] border-[#B8735B]/40"
                : t.type === "info"
                  ? "bg-[#F3EDE3]/95 text-[#1C1A18] border-[#D3C7B6]"
                  : "bg-[#1C1A18]/95 text-[#FAF7F2] border-[#1C1A18]"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
