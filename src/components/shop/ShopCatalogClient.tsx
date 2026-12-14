"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, Search, ChevronDown } from "lucide-react";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import { AGE_GROUPS, SIZES } from "@/lib/format";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

const COLOR_FILTERS = [
  { name: "Oatmeal", hex: "#DFD5C6" },
  { name: "Sage", hex: "#8B9A86" },
  { name: "Dusty Rose", hex: "#C9A49A" },
  { name: "Terracotta", hex: "#B8735B" },
  { name: "Ivory", hex: "#F5EFE6" },
  { name: "Sandstone", hex: "#D1C0A8" },
];

const PRICE_RANGES = [
  { label: "All Prices", min: "", max: "" },
  { label: "Under ₹1,200", min: "", max: "1200" },
  { label: "₹1,200 – ₹2,000", min: "1200", max: "2000" },
  { label: "₹2,000+", min: "2000", max: "" },
];

interface ShopCatalogClientProps {
  categories: CategoryOption[];
  lockedCollection?: string;
  pageTitle?: string;
  pageSubtitle?: string;
}

export function ShopCatalogClient({
  categories,
  lockedCollection,
  pageTitle = "The LOOMCUB Wardrobe",
  pageSubtitle = "Breathable organic cotton and European linen crafted for ages 0–12 years.",
}: ShopCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Filter states derived from URL + local overrides
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const gender = searchParams.get("gender") || "";
  const ageGroup = searchParams.get("ageGroup") || "";
  const size = searchParams.get("size") || "";
  const color = searchParams.get("color") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sort = searchParams.get("sort") || "newest";
  const newArrival = searchParams.get("newArrival") || "";

  const [searchInput, setSearchInput] = useState(q);

  const updateFilter = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v) params.set(k, v);
        else params.delete(k);
      }
      const qs = params.toString();
      const basePath = lockedCollection ? `/collections/${lockedCollection}` : "/shop";
      router.replace(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
      setPage(1);
    },
    [searchParams, lockedCollection, router]
  );

  const setQ = (val: string) => {
    setSearchInput(val);
    updateFilter({ q: val.trim() });
  };
  const setCategory = (val: string) => updateFilter({ category: val });
  const setGender = (val: string) => updateFilter({ gender: val });
  const setAgeGroup = (val: string) => updateFilter({ ageGroup: val });
  const setSize = (val: string) => updateFilter({ size: val });
  const setColor = (val: string) => updateFilter({ color: val });
  const setMinPrice = (val: string) => updateFilter({ minPrice: val });
  const setMaxPrice = (val: string) => updateFilter({ maxPrice: val });
  const setSort = (val: string) => updateFilter({ sort: val });

  const fetchProducts = useCallback(
    async (targetPage: number, append = false) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (lockedCollection) params.set("collection", lockedCollection);
        if (q.trim()) params.set("q", q.trim());
        if (category) params.set("category", category);
        if (gender) params.set("gender", gender);
        if (ageGroup) params.set("ageGroup", ageGroup);
        if (size) params.set("size", size);
        if (color) params.set("color", color);
        if (minPrice) params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);
        if (sort) params.set("sort", sort);
        if (newArrival === "true") params.set("newArrival", "true");
        params.set("page", String(targetPage));
        params.set("limit", "12");

        const res = await fetch(`/api/products?${params.toString()}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setProducts((prev) => (append ? [...prev, ...(data.products || [])] : data.products || []));
          setTotal(data.pagination?.total ?? 0);
          setTotalPages(data.pagination?.totalPages ?? 1);
        }
      } finally {
        setLoading(false);
      }
    },
    [lockedCollection, q, category, gender, ageGroup, size, color, minPrice, maxPrice, sort, newArrival]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchProducts(1, false);
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const clearAllFilters = () => {
    setSearchInput("");
    setPage(1);
    router.replace(lockedCollection ? `/collections/${lockedCollection}` : "/shop", { scroll: false });
  };

  const activeFilterCount = [
    q,
    category,
    gender,
    ageGroup,
    size,
    color,
    minPrice || maxPrice,
    newArrival,
  ].filter(Boolean).length;

  const FilterPanel = (
    <div className="space-y-7">
      {/* Gender */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#686159] mb-3">
          Shop For
        </h3>
        <div className="flex flex-wrap gap-2">
          {["", "BOYS", "GIRLS", "UNISEX"].map((g) => (
            <button
              key={g || "all"}
              onClick={() => setGender(g)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                gender === g
                  ? "bg-[#1C1A18] text-[#FAF7F2] border-[#1C1A18]"
                  : "bg-[#FAF7F2] text-[#1C1A18] border-[#D3C7B6] hover:border-[#1C1A18]"
              }`}
            >
              {g === "" ? "All" : g === "BOYS" ? "Boys" : g === "GIRLS" ? "Girls" : "Unisex"}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#686159] mb-3">
          Category
        </h3>
        <div className="space-y-1.5">
          <button
            onClick={() => setCategory("")}
            className={`block w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${
              category === "" ? "bg-[#F3EDE3] font-semibold" : "hover:bg-[#F3EDE3]/60 text-[#686159]"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.slug)}
              className={`block w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${
                category === cat.slug ? "bg-[#F3EDE3] font-semibold text-[#1C1A18]" : "hover:bg-[#F3EDE3]/60 text-[#686159]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Age Group */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#686159] mb-3">
          Age Group
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {AGE_GROUPS.map((age) => (
            <button
              key={age}
              onClick={() => setAgeGroup(ageGroup === age ? "" : age)}
              className={`px-2.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                ageGroup === age
                  ? "bg-[#1C1A18] text-[#FAF7F2] border-[#1C1A18]"
                  : "bg-[#FAF7F2] border-[#E6DDD0] hover:border-[#1C1A18]"
              }`}
            >
              {age}
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#686159] mb-3">
          Size
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((s) => (
            <button
              key={s}
              onClick={() => setSize(size === s ? "" : s)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                size === s
                  ? "bg-[#1C1A18] text-[#FAF7F2] border-[#1C1A18]"
                  : "bg-[#FAF7F2] border-[#E6DDD0] hover:border-[#1C1A18]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#686159] mb-3">
          Color Palette
        </h3>
        <div className="flex flex-wrap gap-2.5">
          {COLOR_FILTERS.map((c) => (
            <button
              key={c.name}
              onClick={() => setColor(color === c.name ? "" : c.name)}
              title={c.name}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs transition-all ${
                color === c.name
                  ? "border-[#1C1A18] bg-[#F3EDE3] font-semibold"
                  : "border-[#E6DDD0] hover:border-[#1C1A18]"
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-[#1C1A18]/20"
                style={{ backgroundColor: c.hex }}
              />
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#686159] mb-3">
          Price Range
        </h3>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((range) => {
            const active = minPrice === range.min && maxPrice === range.max;
            return (
              <button
                key={range.label}
                onClick={() => {
                  setMinPrice(range.min);
                  setMaxPrice(range.max);
                }}
                className={`block w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  active ? "bg-[#F3EDE3] font-semibold text-[#1C1A18]" : "hover:bg-[#F3EDE3]/60 text-[#686159]"
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          onClick={clearAllFilters}
          className="w-full py-2.5 rounded-full border border-[#1C1A18] text-xs font-semibold uppercase tracking-[0.15em] hover:bg-[#1C1A18] hover:text-[#FAF7F2] transition-colors"
        >
          Clear All Filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header */}
      <div className="border-b border-[#E6DDD0] pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">
            LOOMCUB Curated Catalog
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium">{pageTitle}</h1>
          <p className="text-sm text-[#686159] max-w-xl">{pageSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search input */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#686159] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search pieces..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#F3EDE3] border border-[#E6DDD0] text-sm focus:outline-none focus:border-[#1C1A18]"
            />
          </div>

          {/* Mobile Filter Trigger */}
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#1C1A18] text-xs font-semibold uppercase tracking-wider"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
          </button>

          {/* Sort Select */}
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="appearance-none pl-4 pr-9 py-2.5 rounded-full bg-[#FAF7F2] border border-[#D3C7B6] text-xs font-semibold uppercase tracking-wider focus:outline-none focus:border-[#1C1A18]"
            >
              <option value="newest">Sort: Newest</option>
              <option value="popular">Sort: Popularity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#686159] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-12 gap-10">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24">{FilterPanel}</div>
        </aside>

        {/* Product Results */}
        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#686159]">
            <span>
              Showing <strong>{products.length}</strong> of <strong>{total}</strong> pieces
            </span>
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {gender && (
                  <button onClick={() => setGender("")} className="px-2.5 py-1 rounded-full bg-[#F3EDE3] text-[#1C1A18] inline-flex items-center gap-1">
                    {gender} <X className="w-3 h-3" />
                  </button>
                )}
                {ageGroup && (
                  <button onClick={() => setAgeGroup("")} className="px-2.5 py-1 rounded-full bg-[#F3EDE3] text-[#1C1A18] inline-flex items-center gap-1">
                    {ageGroup} <X className="w-3 h-3" />
                  </button>
                )}
                {size && (
                  <button onClick={() => setSize("")} className="px-2.5 py-1 rounded-full bg-[#F3EDE3] text-[#1C1A18] inline-flex items-center gap-1">
                    Size {size} <X className="w-3 h-3" />
                  </button>
                )}
                {color && (
                  <button onClick={() => setColor("")} className="px-2.5 py-1 rounded-full bg-[#F3EDE3] text-[#1C1A18] inline-flex items-center gap-1">
                    {color} <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}
          </div>

          {loading && products.length === 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 animate-pulse">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-[3/4] rounded-2xl bg-[#E6DDD0]/60" />
                  <div className="h-4 bg-[#E6DDD0]/60 rounded w-3/4" />
                  <div className="h-3 bg-[#E6DDD0]/60 rounded w-1/3" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-3xl bg-[#F3EDE3] border border-[#E6DDD0] p-12 text-center space-y-4">
              <p className="font-serif text-3xl">No pieces matched your selection</p>
              <p className="text-sm text-[#686159] max-w-md mx-auto">
                Try clearing one or two filters to discover more organic cotton and linen outfits.
              </p>
              <button
                onClick={clearAllFilters}
                className="px-6 py-2.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.15em]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {page < totalPages && (
                <div className="pt-8 text-center">
                  <button
                    onClick={() => {
                      const next = page + 1;
                      setPage(next);
                      fetchProducts(next, true);
                    }}
                    disabled={loading}
                    className="px-8 py-3 rounded-full border border-[#1C1A18] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#1C1A18] hover:text-[#FAF7F2] transition-colors disabled:opacity-50"
                  >
                    {loading ? "Loading..." : "Load More Pieces"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#1C1A18]/45" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative ml-auto w-[85%] max-w-sm bg-[#FAF7F2] h-full overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E6DDD0]">
              <h2 className="font-serif text-2xl">Filter Wardrobe</h2>
              <button onClick={() => setMobileFiltersOpen(false)} className="p-2 rounded-full hover:bg-[#F3EDE3]">
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full py-3 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-widest"
            >
              Show {total} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
