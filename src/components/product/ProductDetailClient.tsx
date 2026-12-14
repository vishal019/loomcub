"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingBag,
  Zap,
  Ruler,
  Truck,
  RefreshCw,
  ShieldCheck,
  ZoomIn,
  X,
  Plus,
  Minus,
  ChevronDown,
  MapPin,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import { SIZE_GUIDE_ROWS, formatINR, getDiscountPercent, parseAgeGroups } from "@/lib/format";

export interface ProductDetailData {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  materialCare: string;
  price: number;
  compareAtPrice: number | null;
  gender: string;
  ageGroups: string;
  isNewArrival: boolean;
  isBestSeller: boolean;
  category: { id: string; name: string; slug: string };
  images: { id: string; url: string; alt: string; sortOrder: number }[];
  variants: {
    id: string;
    size: string;
    colorName: string;
    colorHex: string;
    sku: string;
    stock: number;
    priceOverride: number | null;
  }[];
}

export function ProductDetailClient({
  product,
  related,
}: {
  product: ProductDetailData;
  related: ProductCardData[];
}) {
  const router = useRouter();
  const { addToCart, wishlistIds, toggleWishlist } = useStore();
  const isWishlisted = wishlistIds.includes(product.id);

  // Image gallery & zoom state
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [zoomModalOpen, setZoomModalOpen] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [isHoverZooming, setIsHoverZooming] = useState(false);

  // Colors & sizes from real variants
  const colors = Array.from(
    new Map(product.variants.map((v) => [v.colorName, { name: v.colorName, hex: v.colorHex }])).values()
  );
  const [selectedColor, setSelectedColor] = useState(colors[0]?.name || "");

  const variantsForColor = product.variants.filter((v) => v.colorName === selectedColor);
  const firstInStock = variantsForColor.find((v) => v.stock > 0) || variantsForColor[0] || product.variants[0];
  const [selectedSize, setSelectedSize] = useState(firstInStock?.size || "");

  const selectedVariant =
    product.variants.find((v) => v.colorName === selectedColor && v.size === selectedSize) ||
    firstInStock;

  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<"care" | "shipping" | null>("care");

  // PIN code checker
  const [pincode, setPincode] = useState("");
  const [pinLoading, setPinLoading] = useState(false);
  const [pinResult, setPinResult] = useState<{
    serviceable: boolean;
    pincode: string;
    city: string;
    state: string;
    estimatedDays: string;
    codAvailable: boolean;
    courierPartner: string;
  } | null>(null);

  // Recently viewed persistence
  const [recentlyViewed, setRecentlyViewed] = useState<ProductCardData[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const key = "loomcub_recently_viewed";
        const existing: ProductCardData[] = JSON.parse(localStorage.getItem(key) || "[]");
        const currentSummary: ProductCardData = {
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          isNewArrival: product.isNewArrival,
          isBestSeller: product.isBestSeller,
          category: product.category,
          images: product.images,
          variants: product.variants,
        };
        const filtered = existing.filter((p) => p.id !== product.id);
        setRecentlyViewed(filtered.slice(0, 4));
        localStorage.setItem(key, JSON.stringify([currentSummary, ...filtered].slice(0, 8)));
      } catch {
        // ignore localStorage errors
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [product]);

  const handleColorChange = (colorName: string) => {
    setSelectedColor(colorName);
    const matching = product.variants.filter((v) => v.colorName === colorName);
    if (!matching.some((m) => m.size === selectedSize && m.stock > 0)) {
      const next = matching.find((m) => m.stock > 0) || matching[0];
      if (next) setSelectedSize(next.size);
    }
    setQuantity(1);
  };

  const handleSizeChange = (size: string) => {
    setSelectedSize(size);
    setQuantity(1);
  };

  const activePrice = selectedVariant?.priceOverride ?? product.price;
  const discountPct = getDiscountPercent(activePrice, product.compareAtPrice);
  const maxStock = selectedVariant?.stock ?? 0;
  const ages = parseAgeGroups(product.ageGroups);

  const handleAddToCart = async () => {
    if (!selectedVariant || maxStock <= 0) return;
    await addToCart(product.id, selectedVariant.id, quantity, true);
  };

  const handleBuyNow = async () => {
    if (!selectedVariant || maxStock <= 0) return;
    router.push(
      `/checkout?buyNow=1&productId=${encodeURIComponent(product.id)}&variantId=${encodeURIComponent(selectedVariant.id)}&qty=${quantity}`
    );
  };

  const handlePinCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincode.trim()) return;
    setPinLoading(true);
    try {
      const res = await fetch(`/api/pincode?code=${encodeURIComponent(pincode.trim())}`);
      if (res.ok) {
        setPinResult(await res.json());
      }
    } finally {
      setPinLoading(false);
    }
  };

  const activeImage = product.images[activeImgIdx] || product.images[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#686159] mb-6 sm:mb-8">
        <Link href="/" className="hover:text-[#1C1A18]">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#1C1A18]">Shop</Link>
        <span>/</span>
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-[#1C1A18]">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-[#1C1A18] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main 2-Column Product Layout */}
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {/* Thumbnails */}
          <div className="flex sm:flex-col gap-3 overflow-x-auto sm:w-20 shrink-0">
            {product.images.map((img, idx) => (
              <button
                key={img.id}
                onClick={() => setActiveImgIdx(idx)}
                className={`w-16 h-20 sm:w-20 sm:h-26 rounded-xl overflow-hidden border-2 transition-all shrink-0 bg-[#F3EDE3] ${
                  activeImgIdx === idx ? "border-[#1C1A18]" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img src={img.url} alt={img.alt} className="w-full h-full object-cover object-top" />
              </button>
            ))}
          </div>

          {/* Primary Zoomable Image */}
          <div className="flex-1">
            <div
              className="relative aspect-[3/4] rounded-3xl overflow-hidden bg-[#F3EDE3] border border-[#E6DDD0] cursor-zoom-in"
              onMouseEnter={() => setIsHoverZooming(true)}
              onMouseLeave={() => setIsHoverZooming(false)}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                setZoomOrigin({ x, y });
              }}
              onClick={() => setZoomModalOpen(true)}
            >
              <img
                src={activeImage?.url || "/images/collection-essentials.jpg"}
                alt={activeImage?.alt || product.name}
                style={
                  isHoverZooming
                    ? { transform: "scale(1.6)", transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` }
                    : undefined
                }
                className="w-full h-full object-cover object-top transition-transform duration-200"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomModalOpen(true);
                }}
                aria-label="Open full image zoom"
                className="absolute bottom-4 right-4 p-2.5 rounded-full bg-[#FAF7F2]/90 backdrop-blur-md text-[#1C1A18] border border-[#E6DDD0] shadow-sm hover:bg-[#FAF7F2]"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Product Info & Variant Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2 border-b border-[#E6DDD0] pb-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B8735B]">
                {product.category.name} · {product.gender}
              </span>
              {selectedVariant && (
                <span className="text-[11px] text-[#686159]">SKU: {selectedVariant.sku}</span>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-medium leading-tight">
              {product.name}
            </h1>

            <p className="text-sm text-[#686159]">{product.shortDescription}</p>

            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-2xl font-semibold text-[#1C1A18]">{formatINR(activePrice)}</span>
              {product.compareAtPrice && product.compareAtPrice > activePrice && (
                <>
                  <span className="text-base text-[#938B81] line-through">
                    {formatINR(product.compareAtPrice)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F5EBE7] text-[#B8735B] text-xs font-semibold">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-[#686159]">Inclusive of all taxes · Complimentary shipping above ₹1,999</p>
          </div>

          {/* Color Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.16em] font-semibold text-[#686159]">
                Color: <span className="text-[#1C1A18]">{selectedColor}</span>
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => handleColorChange(c.name)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-medium transition-all ${
                    selectedColor === c.name
                      ? "border-[#1C1A18] bg-[#F3EDE3] font-semibold shadow-xs"
                      : "border-[#D3C7B6] hover:border-[#1C1A18]"
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-[#1C1A18]/20"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.16em] font-semibold text-[#686159]">
                Select Size ({ages.join(" · ")})
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1A18] underline underline-offset-4 hover:text-[#B8735B]"
              >
                <Ruler className="w-3.5 h-3.5" /> Size Guide
              </button>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {variantsForColor.map((v) => {
                const outOfStock = v.stock <= 0;
                const active = selectedSize === v.size;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={outOfStock}
                    onClick={() => handleSizeChange(v.size)}
                    className={`py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                      outOfStock
                        ? "border-[#E6DDD0] text-[#938B81] bg-[#F3EDE3]/50 line-through cursor-not-allowed"
                        : active
                          ? "bg-[#1C1A18] text-[#FAF7F2] border-[#1C1A18]"
                          : "bg-[#FAF7F2] text-[#1C1A18] border-[#D3C7B6] hover:border-[#1C1A18]"
                    }`}
                  >
                    {v.size}
                  </button>
                );
              })}
            </div>

            {selectedVariant && (
              <p className="text-xs font-medium">
                {selectedVariant.stock > 5 ? (
                  <span className="text-[#4F624A]">● In Stock — Ready to ship within 24 hours</span>
                ) : selectedVariant.stock > 0 ? (
                  <span className="text-[#B8735B]">● Only {selectedVariant.stock} left in {selectedVariant.size}</span>
                ) : (
                  <span className="text-[#B8735B]">● Currently sold out in this size</span>
                )}
              </p>
            )}
          </div>

          {/* Quantity + Add to Cart + Buy Now */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#D3C7B6] rounded-full bg-[#FAF7F2]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 hover:bg-[#F3EDE3] rounded-l-full"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, maxStock), q + 1))}
                  className="p-3 hover:bg-[#F3EDE3] rounded-r-full"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={maxStock <= 0}
                onClick={handleAddToCart}
                className="flex-1 py-3.5 px-6 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#3A3530] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                {maxStock > 0 ? "Add to Bag" : "Out of Stock"}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Save to wishlist"
                className={`p-3.5 rounded-full border transition-colors ${
                  isWishlisted
                    ? "bg-[#B8735B] border-[#B8735B] text-[#FAF7F2]"
                    : "border-[#D3C7B6] hover:border-[#1C1A18]"
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={maxStock <= 0}
              onClick={handleBuyNow}
              className="w-full py-3.5 rounded-full border border-[#1C1A18] bg-[#F3EDE3] text-[#1C1A18] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#E6DDD0] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Zap className="w-3.5 h-3.5 text-[#B8735B]" /> Buy Now · Express Checkout
            </button>
          </div>

          {/* Delivery PIN Code Checker */}
          <div className="p-4 rounded-2xl bg-[#F3EDE3]/80 border border-[#E6DDD0] space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#B8735B]" /> Check Delivery & COD Availability
            </p>
            <form onSubmit={handlePinCheck} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit PIN code (e.g. 400050)"
                className="flex-1 px-4 py-2 rounded-full bg-[#FAF7F2] border border-[#D3C7B6] text-xs focus:outline-none focus:border-[#1C1A18]"
              />
              <button
                type="submit"
                disabled={pinLoading}
                className="px-4 py-2 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-medium"
              >
                {pinLoading ? "Checking..." : "Check"}
              </button>
            </form>
            {pinResult && (
              <div className="text-xs">
                {pinResult.serviceable ? (
                  <div className="flex items-start gap-2 text-[#4F624A]">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">
                        Delivers to {pinResult.city}, {pinResult.state} ({pinResult.pincode}) in {pinResult.estimatedDays}
                      </p>
                      <p className="text-[#686159]">
                        Cash on Delivery available · Fulfilled by {pinResult.courierPartner}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="flex items-center gap-1.5 text-[#B8735B]">
                    <AlertCircle className="w-4 h-4" /> Please enter a valid 6-digit Indian PIN code.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Description & Accordions */}
          <div className="space-y-4 pt-2">
            <p className="text-sm text-[#686159] leading-relaxed">{product.description}</p>

            <div className="border-t border-[#E6DDD0]">
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === "care" ? null : "care")}
                className="w-full py-4 flex items-center justify-between text-left text-xs font-semibold uppercase tracking-[0.16em]"
              >
                <span>Material & Care Instructions</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === "care" ? "rotate-180" : ""}`} />
              </button>
              {openAccordion === "care" && (
                <div className="pb-4 text-sm text-[#686159] leading-relaxed">
                  {product.materialCare}
                </div>
              )}
            </div>

            <div className="border-y border-[#E6DDD0]">
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === "shipping" ? null : "shipping")}
                className="w-full py-4 flex items-center justify-between text-left text-xs font-semibold uppercase tracking-[0.16em]"
              >
                <span>Shipping & 14-Day Easy Exchanges</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === "shipping" ? "rotate-180" : ""}`} />
              </button>
              {openAccordion === "shipping" && (
                <div className="pb-4 space-y-2 text-sm text-[#686159]">
                  <p className="flex items-center gap-2"><Truck className="w-4 h-4 text-[#7D8E78]" /> Dispatched within 24 hours; complimentary express shipping over ₹1,999.</p>
                  <p className="flex items-center gap-2"><RefreshCw className="w-4 h-4 text-[#7D8E78]" /> Hassle-free 14-day size exchanges & returns from your account portal.</p>
                  <p className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-[#7D8E78]" /> Pre-washed & safety-tested for sensitive young skin.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E6DDD0]">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#686159] mb-1">
                Complete the Wardrobe
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium">You May Also Love</h2>
            </div>
            <Link href="/shop" className="text-xs font-semibold uppercase tracking-widest border-b border-[#1C1A18] pb-0.5">
              Shop All
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Products */}
      {recentlyViewed.length > 0 && (
        <section className="mt-16 pt-14 border-t border-[#E6DDD0]">
          <h2 className="font-serif text-3xl font-medium mb-8">Recently Viewed</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {recentlyViewed.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Zoom Modal */}
      {zoomModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1A18]/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setZoomModalOpen(false)}
        >
          <button
            onClick={() => setZoomModalOpen(false)}
            className="absolute top-5 right-5 p-3 rounded-full bg-[#FAF7F2] text-[#1C1A18]"
            aria-label="Close zoom"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={activeImage?.url}
            alt={activeImage?.alt || product.name}
            className="max-h-[90vh] max-w-full rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1A18]/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="bg-[#FAF7F2] border border-[#E6DDD0] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E6DDD0] pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#B8735B] font-semibold">LOOMCUB Fit Guide</p>
                <h3 className="font-serif text-2xl sm:text-3xl font-medium">Kids Measurement Chart</h3>
              </div>
              <button onClick={() => setSizeGuideOpen(false)} className="p-2 rounded-full hover:bg-[#F3EDE3]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#686159]">
              Our silhouettes are thoughtfully cut with relaxed comfort ease. If your child is between two sizes, we recommend sizing up for extra room to grow.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#D3C7B6] text-[#686159] uppercase text-[11px] tracking-wider">
                    <th className="py-2.5 pr-3">Size</th>
                    <th className="py-2.5 pr-3">Age</th>
                    <th className="py-2.5 pr-3">Height</th>
                    <th className="py-2.5 pr-3">Chest</th>
                    <th className="py-2.5">Waist</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DDD0]">
                  {SIZE_GUIDE_ROWS.map((row) => (
                    <tr key={row.size}>
                      <td className="py-2.5 pr-3 font-semibold">{row.size}</td>
                      <td className="py-2.5 pr-3 text-[#686159]">{row.age}</td>
                      <td className="py-2.5 pr-3">{row.height}</td>
                      <td className="py-2.5 pr-3">{row.chest}</td>
                      <td className="py-2.5">{row.waist}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
