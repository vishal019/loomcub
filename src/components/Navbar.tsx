"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useStore } from "./StoreProvider";
import { AGE_GROUPS, formatINR } from "@/lib/format";

interface SearchHit {
  id: string;
  name: string;
  slug: string;
  price: number;
  images: { url: string; alt: string }[];
  category: { name: string };
}

const ANNOUNCEMENTS = [
  "Complimentary Express Shipping on orders above ₹1,999 · Code WELCOME10 for 10% off",
  "Autumn-Sun Organic Linen Capsule is Live · GOTS-Certified Skin-Friendly Fabrics",
  "Easy 14-Day Size Exchanges & Cash on Delivery Available Across India",
];

export function Navbar() {
  const router = useRouter();
  const { user, cartCount, setCartOpen, wishlistIds } = useStore();
  const [promoIndex, setPromoIndex] = useState(0);
  const [showPromo, setShowPromo] = useState(true);
  const [megaOpen, setMegaOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setPromoIndex((i) => (i + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = searchQuery.trim();
    const handle = setTimeout(async () => {
      if (!trimmed) {
        setSearchResults([]);
        return;
      }
      setSearching(true);
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(trimmed)}&limit=5`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.products || []);
        }
      } finally {
        setSearching(false);
      }
    }, 240);
    return () => clearTimeout(handle);
  }, [searchQuery, searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Announcement Bar */}
      {showPromo && (
        <div className="bg-[#1C1A18] text-[#FAF7F2] text-[11px] sm:text-xs tracking-wide py-2 px-4 relative">
          <div className="max-w-7xl mx-auto flex items-center justify-center text-center gap-2 pr-6">
            <Sparkles className="w-3.5 h-3.5 text-[#C9A49A] shrink-0 hidden sm:inline" />
            <p className="truncate font-medium">{ANNOUNCEMENTS[promoIndex]}</p>
          </div>
          <button
            onClick={() => setShowPromo(false)}
            aria-label="Close announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#D3C7B6] hover:text-white p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Header */}
      <div
        className={`transition-all duration-300 border-b ${
          scrolled
            ? "bg-[#FAF7F2]/95 backdrop-blur-md border-[#E6DDD0] shadow-[0_6px_24px_rgba(28,26,24,0.05)]"
            : "bg-[#FAF7F2] border-[#E6DDD0]/80"
        }`}
        onMouseLeave={() => setMegaOpen(null)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[74px] flex items-center justify-between gap-4">
          {/* Mobile menu toggle */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 -ml-2 text-[#1C1A18] hover:bg-[#F3EDE3] rounded-full"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2 text-[#1C1A18] hover:bg-[#F3EDE3] rounded-full"
              aria-label="Search"
            >
              <Search className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Logo */}
          <div className="shrink-0">
            <BrandLogo />
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-[13px] font-medium tracking-[0.06em] uppercase text-[#1C1A18]">
            <Link href="/shop?newArrival=true" className="hover:text-[#B8735B] transition-colors py-2">
              New Arrivals
            </Link>

            <div
              onMouseEnter={() => setMegaOpen("boys")}
              className="relative py-2"
            >
              <Link href="/shop?gender=BOYS" className="inline-flex items-center gap-1 hover:text-[#B8735B] transition-colors">
                Boys <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </Link>
            </div>

            <div
              onMouseEnter={() => setMegaOpen("girls")}
              className="relative py-2"
            >
              <Link href="/shop?gender=GIRLS" className="inline-flex items-center gap-1 hover:text-[#B8735B] transition-colors">
                Girls <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </Link>
            </div>

            <Link href="/shop?gender=UNISEX" className="hover:text-[#B8735B] transition-colors py-2">
              Unisex
            </Link>

            <div
              onMouseEnter={() => setMegaOpen("collections")}
              className="relative py-2"
            >
              <Link href="/shop" className="inline-flex items-center gap-1 hover:text-[#B8735B] transition-colors">
                Collections <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </Link>
            </div>

            <Link href="/about" className="hover:text-[#B8735B] transition-colors py-2">
              About Us
            </Link>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setSearchOpen((v) => !v)}
              className="hidden lg:inline-flex p-2.5 text-[#1C1A18] hover:bg-[#F3EDE3] rounded-full transition-colors"
              aria-label="Search products"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.7} />
            </button>

            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-[11px] font-medium tracking-wider uppercase hover:bg-[#3A3530] transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#C9A49A]" />
                Admin
              </Link>
            )}

            <Link
              href={user ? "/account" : "/login"}
              className="p-2.5 text-[#1C1A18] hover:bg-[#F3EDE3] rounded-full transition-colors relative"
              aria-label={user ? "My Account" : "Sign In"}
              title={user ? user.name : "Sign In"}
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.7} />
              {user && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#7D8E78] ring-2 ring-[#FAF7F2]" />
              )}
            </Link>

            <Link
              href={user ? "/account?tab=wishlist" : "/shop"}
              className="p-2.5 text-[#1C1A18] hover:bg-[#F3EDE3] rounded-full transition-colors relative"
              aria-label="Wishlist"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.7} />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#B8735B] text-[#FAF7F2] text-[10px] font-semibold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => setCartOpen(true)}
              className="p-2.5 text-[#1C1A18] hover:bg-[#F3EDE3] rounded-full transition-colors relative inline-flex items-center gap-1.5"
              aria-label="Shopping bag"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.7} />
              <span className="min-w-[19px] h-[19px] px-1 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-[10px] font-semibold flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="hidden lg:block absolute left-0 right-0 bg-[#FAF7F2] border-b border-[#E6DDD0] shadow-xl"
            >
              <div className="max-w-7xl mx-auto px-8 py-8 grid grid-cols-12 gap-8">
                <div className="col-span-3 space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#686159]">
                    {megaOpen === "boys"
                      ? "Boys Wardrobe"
                      : megaOpen === "girls"
                        ? "Girls Wardrobe"
                        : "Curated Collections"}
                  </p>
                  <ul className="space-y-2.5 text-sm">
                    {megaOpen === "boys" && (
                      <>
                        <li><Link href="/shop?gender=BOYS" onClick={() => setMegaOpen(null)} className="hover:text-[#B8735B]">All Boys Wear</Link></li>
                        <li><Link href="/shop?gender=BOYS&category=shirts-tops" onClick={() => setMegaOpen(null)} className="hover:text-[#B8735B]">Linen Shirts & Tops</Link></li>
                        <li><Link href="/shop?gender=BOYS&category=bottoms" onClick={() => setMegaOpen(null)} className="hover:text-[#B8735B]">Relaxed Chinos & Bottoms</Link></li>
                        <li><Link href="/collections/premium-sets" onClick={() => setMegaOpen(null)} className="hover:text-[#B8735B]">Two-Piece Co-ord Sets</Link></li>
                      </>
                    )}
                    {megaOpen === "girls" && (
                      <>
                        <li><Link href="/shop?gender=GIRLS" onClick={() => setMegaOpen(null)} className="hover:text-[#B8735B]">All Girls Wear</Link></li>
                        <li><Link href="/shop?gender=GIRLS&category=dresses" onClick={() => setMegaOpen(null)} className="hover:text-[#B8735B]">Embroidered & Muslin Dresses</Link></li>
                        <li><Link href="/shop?gender=GIRLS&category=essentials" onClick={() => setMegaOpen(null)} className="hover:text-[#B8735B]">Henley Tops & Basics</Link></li>
                        <li><Link href="/collections/girls-collection" onClick={() => setMegaOpen(null)} className="hover:text-[#B8735B]">Girls Atelier Edit</Link></li>
                      </>
                    )}
                    {megaOpen === "collections" && (
                      <>
                        <li><Link href="/collections/boys-collection" onClick={() => setMegaOpen(null)} className="hover:text-[#B8735B]">Boys Collection</Link></li>
                        <li><Link href="/collections/girls-collection" onClick={() => setMegaOpen(null)} className="hover:text-[#B8735B]">Girls Collection</Link></li>
                        <li><Link href="/collections/unisex-collection" onClick={() => setMegaOpen(null)} className="hover:text-[#B8735B]">Unisex Collection</Link></li>
                        <li><Link href="/collections/everyday-essentials" onClick={() => setMegaOpen(null)} className="hover:text-[#B8735B]">Everyday Essentials</Link></li>
                        <li><Link href="/collections/premium-sets" onClick={() => setMegaOpen(null)} className="hover:text-[#B8735B]">Premium Sets</Link></li>
                        <li><Link href="/shop?newArrival=true" onClick={() => setMegaOpen(null)} className="hover:text-[#B8735B]">New Arrivals</Link></li>
                      </>
                    )}
                  </ul>
                </div>

                <div className="col-span-3 space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#686159]">
                    Shop by Age
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {AGE_GROUPS.map((age) => (
                      <Link
                        key={age}
                        href={`/shop?ageGroup=${encodeURIComponent(age)}`}
                        onClick={() => setMegaOpen(null)}
                        className="px-3 py-2 rounded-lg bg-[#F3EDE3] hover:bg-[#E6DDD0] text-xs font-medium text-[#1C1A18] transition-colors"
                      >
                        {age}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="col-span-6 grid grid-cols-2 gap-4">
                  <Link
                    href="/collections/boys-collection"
                    onClick={() => setMegaOpen(null)}
                    className="group relative overflow-hidden rounded-xl bg-[#F3EDE3] aspect-[4/3]"
                  >
                    <img
                      src="/images/collection-boys.jpg"
                      alt="Boys Linen Edit"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1C1A18]/65 via-transparent to-transparent flex items-end p-4">
                      <div className="text-[#FAF7F2]">
                        <p className="text-[10px] uppercase tracking-[0.2em] opacity-85">Editorial</p>
                        <p className="font-serif text-lg">Sunlit Linen Boys</p>
                      </div>
                    </div>
                  </Link>
                  <Link
                    href="/collections/girls-collection"
                    onClick={() => setMegaOpen(null)}
                    className="group relative overflow-hidden rounded-xl bg-[#F3EDE3] aspect-[4/3]"
                  >
                    <img
                      src="/images/collection-girls.jpg"
                      alt="Girls Embroidered Edit"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1C1A18]/65 via-transparent to-transparent flex items-end p-4">
                      <div className="text-[#FAF7F2]">
                        <p className="text-[10px] uppercase tracking-[0.2em] opacity-85">Atelier Drop</p>
                        <p className="font-serif text-lg">Heirloom Cotton Dresses</p>
                      </div>
                    </div>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Expandable Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-[#E6DDD0] bg-[#FAF7F2] overflow-hidden"
            >
              <div className="max-w-4xl mx-auto px-4 py-5">
                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <Search className="w-4 h-4 text-[#686159] absolute left-4" />
                  <input
                    autoFocus
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search linen shirts, smocked dresses, sage knitwear, co-ord sets..."
                    className="w-full pl-11 pr-24 py-3 rounded-full bg-[#F3EDE3] border border-[#E6DDD0] text-sm focus:outline-none focus:border-[#1C1A18]"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 px-4 py-1.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-medium hover:bg-[#3A3530]"
                  >
                    Search
                  </button>
                </form>

                {searchQuery.trim() && (
                  <div className="mt-4 space-y-2">
                    {searching ? (
                      <p className="text-xs text-[#686159] px-2">Searching LOOMCUB wardrobe...</p>
                    ) : searchResults.length === 0 ? (
                      <p className="text-xs text-[#686159] px-2">No pieces matched &ldquo;{searchQuery}&rdquo;.</p>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-2">
                        {searchResults.map((item) => (
                          <Link
                            key={item.id}
                            href={`/product/${item.slug}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#F3EDE3] transition-colors"
                          >
                            <img
                              src={item.images[0]?.url || "/images/collection-essentials.jpg"}
                              alt={item.name}
                              className="w-12 h-14 object-cover rounded-lg bg-[#E6DDD0]"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-[10px] uppercase tracking-wider text-[#686159]">
                                {item.category.name}
                              </p>
                              <p className="text-sm font-medium truncate">{item.name}</p>
                              <p className="text-xs font-semibold text-[#1C1A18]">{formatINR(item.price)}</p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-[#686159]" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#1C1A18]/45 backdrop-blur-xs z-50 lg:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed top-0 left-0 bottom-0 w-[84%] max-w-xs bg-[#FAF7F2] z-50 p-6 overflow-y-auto shadow-2xl lg:hidden flex flex-col"
            >
              <div className="flex items-center justify-between pb-5 border-b border-[#E6DDD0]">
                <BrandLogo />
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-full hover:bg-[#F3EDE3]"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-5 space-y-4 flex-1">
                <div className="space-y-2.5">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#686159] font-semibold">Shop</p>
                  <Link href="/shop?newArrival=true" onClick={() => setMobileOpen(false)} className="block py-1.5 text-base font-medium">New Arrivals</Link>
                  <Link href="/shop?gender=BOYS" onClick={() => setMobileOpen(false)} className="block py-1.5 text-base font-medium">Boys</Link>
                  <Link href="/shop?gender=GIRLS" onClick={() => setMobileOpen(false)} className="block py-1.5 text-base font-medium">Girls</Link>
                  <Link href="/shop?gender=UNISEX" onClick={() => setMobileOpen(false)} className="block py-1.5 text-base font-medium">Unisex</Link>
                  <Link href="/shop" onClick={() => setMobileOpen(false)} className="block py-1.5 text-base font-medium">All Collections</Link>
                  <Link href="/about" onClick={() => setMobileOpen(false)} className="block py-1.5 text-base font-medium">About Us</Link>
                </div>

                <div className="pt-4 border-t border-[#E6DDD0]">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#686159] font-semibold mb-3">Shop by Age</p>
                  <div className="grid grid-cols-2 gap-2">
                    {AGE_GROUPS.map((age) => (
                      <Link
                        key={age}
                        href={`/shop?ageGroup=${encodeURIComponent(age)}`}
                        onClick={() => setMobileOpen(false)}
                        className="px-3 py-2 rounded-lg bg-[#F3EDE3] text-xs font-medium text-center"
                      >
                        {age}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E6DDD0] space-y-2">
                {user?.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="w-full py-2.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" /> Admin Studio
                  </Link>
                )}
                <Link
                  href={user ? "/account" : "/login"}
                  onClick={() => setMobileOpen(false)}
                  className="w-full py-2.5 rounded-full border border-[#1C1A18] text-xs font-semibold uppercase tracking-wider flex items-center justify-center"
                >
                  {user ? `Account (${user.name.split(" ")[0]})` : "Sign In / Register"}
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
