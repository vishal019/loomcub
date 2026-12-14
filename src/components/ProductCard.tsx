"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatINR, getDiscountPercent } from "@/lib/format";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  isNewArrival: boolean;
  isBestSeller?: boolean;
  category?: { name: string; slug: string };
  images: { url: string; alt: string }[];
  variants: {
    id: string;
    size: string;
    colorName: string;
    colorHex: string;
    stock: number;
    priceOverride: number | null;
  }[];
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { wishlistIds, toggleWishlist, addToCart } = useStore();
  const isWishlisted = wishlistIds.includes(product.id);

  // Deduplicate available colors
  const colors = Array.from(
    new Map(product.variants.map((v) => [v.colorName, { name: v.colorName, hex: v.colorHex }])).values()
  );

  const [selectedColor, setSelectedColor] = useState(colors[0]?.name || "");
  const availableVariantsForColor = product.variants.filter(
    (v) => v.colorName === selectedColor && v.stock > 0
  );
  const sizesForColor = availableVariantsForColor.length > 0
    ? availableVariantsForColor
    : product.variants.filter((v) => v.stock > 0);

  const [selectedSize, setSelectedSize] = useState(sizesForColor[0]?.size || "");
  const [addedFlash, setAddedFlash] = useState(false);

  const primaryImg = product.images[0]?.url || "/images/collection-essentials.jpg";
  const secondaryImg = product.images[1]?.url || primaryImg;
  const discountPct = getDiscountPercent(product.price, product.compareAtPrice);

  const handleColorSelect = (colorName: string) => {
    setSelectedColor(colorName);
    const matching = product.variants.filter((v) => v.colorName === colorName && v.stock > 0);
    if (matching.length > 0 && !matching.some((m) => m.size === selectedSize)) {
      setSelectedSize(matching[0].size);
    }
  };

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const variant =
      product.variants.find(
        (v) => v.colorName === selectedColor && v.size === selectedSize && v.stock > 0
      ) || product.variants.find((v) => v.stock > 0);

    if (!variant) return;
    const ok = await addToCart(product.id, variant.id, 1, true);
    if (ok) {
      setAddedFlash(true);
      setTimeout(() => setAddedFlash(false), 1600);
    }
  };

  return (
    <div className="group flex flex-col">
      {/* Image Box */}
      <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#F3EDE3] border border-[#E6DDD0]/60">
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={primaryImg}
            alt={product.images[0]?.alt || product.name}
            loading="lazy"
            className="w-full h-full object-cover object-top transition-all duration-700 group-hover:scale-[1.03] group-hover:opacity-0"
          />
          <img
            src={secondaryImg}
            alt={product.images[1]?.alt || product.name}
            loading="lazy"
            className="w-full h-full object-cover object-top absolute inset-0 opacity-0 transition-all duration-700 group-hover:opacity-100 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.isNewArrival && (
            <span className="px-2.5 py-1 rounded-full bg-[#FAF7F2]/95 text-[#1C1A18] text-[10px] font-semibold uppercase tracking-[0.14em] shadow-xs">
              New Arrival
            </span>
          )}
          {discountPct > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#B8735B] text-[#FAF7F2] text-[10px] font-semibold tracking-wider">
              {discountPct}% OFF
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all shadow-xs ${
            isWishlisted
              ? "bg-[#B8735B] text-[#FAF7F2]"
              : "bg-[#FAF7F2]/85 text-[#1C1A18] hover:bg-[#FAF7F2]"
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`} />
        </button>

        {/* Quick Add Tray on Hover */}
        <div className="hidden md:flex flex-col gap-2 absolute inset-x-3 bottom-3 p-2.5 rounded-xl bg-[#FAF7F2]/95 backdrop-blur-md border border-[#E6DDD0] opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 shadow-lg">
          <div className="flex flex-wrap gap-1 justify-center">
            {sizesForColor.slice(0, 5).map((v) => (
              <button
                key={v.id}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedSize(v.size);
                }}
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                  selectedSize === v.size
                    ? "bg-[#1C1A18] text-[#FAF7F2]"
                    : "bg-[#F3EDE3] text-[#1C1A18] hover:bg-[#E6DDD0]"
                }`}
              >
                {v.size}
              </button>
            ))}
          </div>
          <button
            onClick={handleQuickAdd}
            className="w-full py-2 rounded-lg bg-[#1C1A18] text-[#FAF7F2] text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-[#3A3530] transition-colors inline-flex items-center justify-center gap-1.5"
          >
            {addedFlash ? (
              <>
                <Check className="w-3.5 h-3.5" /> Added
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" /> Quick Add
              </>
            )}
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="pt-3.5 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-[0.14em] text-[#686159]">
            {product.category?.name || "LOOMCUB"}
          </span>
          {/* Color Swatches */}
          {colors.length > 0 && (
            <div className="flex items-center gap-1.5">
              {colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => handleColorSelect(c.name)}
                  title={c.name}
                  aria-label={`Select color ${c.name}`}
                  className={`w-3.5 h-3.5 rounded-full border transition-transform ${
                    selectedColor === c.name
                      ? "ring-1 ring-offset-2 ring-[#1C1A18] border-[#1C1A18]/40 scale-110"
                      : "border-[#1C1A18]/20"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="block font-medium text-[15px] leading-snug text-[#1C1A18] hover:text-[#B8735B] transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-[#1C1A18]">{formatINR(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-[#938B81] line-through">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
          </div>
          <span className="text-[11px] text-[#686159] hidden sm:inline">
            {sizesForColor.length} sizes
          </span>
        </div>

        {/* Mobile Quick Add */}
        <button
          onClick={handleQuickAdd}
          className="md:hidden mt-2 w-full py-2 rounded-full border border-[#1C1A18] text-[#1C1A18] text-[11px] font-semibold uppercase tracking-[0.12em] hover:bg-[#1C1A18] hover:text-[#FAF7F2] transition-colors"
        >
          {addedFlash ? "Added to Bag" : `Quick Add · ${selectedSize || "Select"}`}
        </button>
      </div>
    </div>
  );
}
