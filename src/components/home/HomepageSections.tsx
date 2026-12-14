"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Sparkles,
  Feather,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { ProductCard, ProductCardData } from "@/components/ProductCard";

interface CollectionItem {
  id: string;
  name: string;
  slug: string;
  subtitle: string | null;
  image: string;
}

const AGE_CARDS = [
  { label: "0–2 Years", query: "0-2 Years", sub: "Nursery & First Steps", tone: "bg-[#F3EDE3]" },
  { label: "2–4 Years", query: "2-4 Years", sub: "Curious Toddlers", tone: "bg-[#EEF1EC]" },
  { label: "4–6 Years", query: "4-6 Years", sub: "Kindergarten Explorers", tone: "bg-[#F5EBE7]" },
  { label: "6–8 Years", query: "6-8 Years", sub: "Sunlit Playgrounds", tone: "bg-[#EFEAE0]" },
  { label: "8–10 Years", query: "8-10 Years", sub: "Big Adventures", tone: "bg-[#ECEFEA]" },
  { label: "10–12 Years", query: "10-12 Years", sub: "Junior Atelier", tone: "bg-[#F3EDE3]" },
];

const BENEFITS = [
  {
    icon: Leaf,
    title: "Premium Quality Fabrics",
    desc: "Pure European flax linen and long-staple GOTS organic cotton.",
  },
  {
    icon: Sparkles,
    title: "Skin-Friendly Materials",
    desc: "AZO-free botanical dyes and tag-free necklines for tender skin.",
  },
  {
    icon: Feather,
    title: "Comfortable Everyday Wear",
    desc: "Relaxed silhouettes engineered for climbing, stretching, and naps.",
  },
  {
    icon: RefreshCw,
    title: "Easy Exchanges",
    desc: "Hassle-free 14-day doorstep exchanges for growing kids.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    desc: "256-bit Razorpay encrypted checkout via UPI, Cards & COD.",
  },
];

const LOOKBOOK_POSTS = [
  {
    img: "/images/hero-editorial.jpg",
    caption: "Morning light in the linen studio · Cloud Ivory & Eucalyptus",
    href: "/product/cloud-ivory-muslin-smock-dress",
  },
  {
    img: "/images/collection-boys.jpg",
    caption: "Tailored ease in Oatmeal Mandarin Linen",
    href: "/product/oatmeal-mandarin-linen-shirt",
  },
  {
    img: "/images/collection-girls.jpg",
    caption: "Delicate botanical embroidery for warm afternoons",
    href: "/product/rosewood-embroidered-flutter-dress",
  },
  {
    img: "/images/collection-unisex.jpg",
    caption: "Combed organic waffle knits in Meadow Sage",
    href: "/product/meadow-sage-waffle-pullover",
  },
  {
    img: "/images/collection-sets.jpg",
    caption: "Terracotta Breeze two-piece holiday co-ord",
    href: "/product/terracotta-breeze-linen-coord-set",
  },
  {
    img: "/images/collection-essentials.jpg",
    caption: "The calm capsule · Everyday Organic Essentials",
    href: "/collections/everyday-essentials",
  },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#EFE8DC]">
      <div className="relative min-h-[540px] sm:min-h-[620px] lg:min-h-[700px] w-full flex items-end lg:items-center">
        <img
          src="/images/hero-editorial.jpg"
          alt="Children laughing and walking in LOOMCUB organic linen and cotton fashion"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Editorial gradient scrim for crisp legibility without obscuring photography */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1A18]/75 via-[#1C1A18]/25 to-transparent lg:bg-gradient-to-r lg:from-[#1C1A18]/70 lg:via-[#1C1A18]/25 lg:to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-10 py-14 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-xl text-[#FAF7F2] space-y-5"
          >
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#FAF7F2]/20 backdrop-blur-md border border-[#FAF7F2]/30 text-[11px] font-medium uppercase tracking-[0.22em]">
              Autumn-Sun Atelier Collection
            </span>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-[68px] font-medium leading-[1.03] tracking-tight">
              Little Styles.
              <br />
              Big Adventures.
            </h1>

            <p className="text-base sm:text-lg text-[#FAF7F2]/90 leading-relaxed max-w-md font-light">
              Thoughtfully designed clothing for every little moment. Crafted in breathable linen and GOTS-certified organic cotton.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/shop?gender=BOYS"
                className="px-7 py-3.5 rounded-full bg-[#FAF7F2] text-[#1C1A18] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#F3EDE3] transition-all inline-flex items-center gap-2 shadow-lg"
              >
                SHOP BOYS <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/shop?gender=GIRLS"
                className="px-7 py-3.5 rounded-full bg-[#1C1A18]/75 backdrop-blur-md border border-[#FAF7F2]/50 text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#1C1A18] transition-all inline-flex items-center gap-2"
              >
                SHOP GIRLS <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function ShopByCollectionSection({ collections }: { collections: CollectionItem[] }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#686159] mb-2">
            Curated Wardrobes
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight">
            Shop by Collection
          </h2>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#1C1A18] border-b border-[#1C1A18] pb-1 self-start sm:self-auto hover:text-[#B8735B] hover:border-[#B8735B] transition-colors"
        >
          View All Pieces <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
        {collections.map((col, idx) => (
          <motion.div
            key={col.id}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: idx * 0.05 }}
          >
            <Link
              href={col.slug === "new-arrivals" ? "/shop?newArrival=true" : `/collections/${col.slug}`}
              className="group block relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#F3EDE3] border border-[#E6DDD0]"
            >
              <img
                src={col.image}
                alt={col.name}
                loading="lazy"
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1A18]/75 via-[#1C1A18]/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 text-[#FAF7F2]">
                {col.subtitle && (
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#E6DDD0] mb-1">
                    {col.subtitle}
                  </p>
                )}
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-xl sm:text-2xl font-medium">{col.name}</h3>
                  <span className="w-8 h-8 rounded-full bg-[#FAF7F2]/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-[#FAF7F2] group-hover:text-[#1C1A18] transition-colors">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function NewArrivalsSection({ products }: { products: ProductCardData[] }) {
  return (
    <section className="bg-[#F3EDE3]/60 border-y border-[#E6DDD0]/80 py-16 sm:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B] mb-2">
              Just Landed
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?newArrival=true"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] border-b border-[#1C1A18] pb-1 self-start sm:self-auto hover:text-[#B8735B] hover:border-[#B8735B]"
          >
            Shop All New In <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function BestSellersCarousel({ products }: { products: ProductCardData[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const step = scrollRef.current.clientWidth * 0.75;
    scrollRef.current.scrollBy({
      left: dir === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
      <div className="flex items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#686159] mb-2">
            Parent Favourites
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight">
            Best Sellers
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll("left")}
            className="w-10 h-10 rounded-full border border-[#D3C7B6] flex items-center justify-center hover:bg-[#1C1A18] hover:text-[#FAF7F2] hover:border-[#1C1A18] transition-colors"
            aria-label="Previous best sellers"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll("right")}
            className="w-10 h-10 rounded-full border border-[#D3C7B6] flex items-center justify-center hover:bg-[#1C1A18] hover:text-[#FAF7F2] hover:border-[#1C1A18] transition-colors"
            aria-label="Next best sellers"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="snap-start shrink-0 w-[68%] sm:w-[45%] lg:w-[23.5%]"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function ShopByAgeSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="text-center max-w-xl mx-auto mb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#686159] mb-2">
          Effortless Sizing
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight mb-3">
          Shop by Age
        </h2>
        <p className="text-sm text-[#686159]">
          Tailored proportions and gentle waistbands designed for every milestone from cradle to twelve.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
        {AGE_CARDS.map((age) => (
          <Link
            key={age.label}
            href={`/shop?ageGroup=${encodeURIComponent(age.query)}`}
            className={`group rounded-2xl p-5 sm:p-6 border border-[#E6DDD0] ${age.tone} hover:border-[#1C1A18] transition-all flex flex-col justify-between min-h-[138px]`}
          >
            <span className="w-8 h-8 rounded-full bg-[#FAF7F2] border border-[#E6DDD0] flex items-center justify-center text-[11px] font-semibold text-[#686159] group-hover:bg-[#1C1A18] group-hover:text-[#FAF7F2] transition-colors">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
            <div className="mt-5">
              <p className="font-serif text-2xl font-semibold text-[#1C1A18]">{age.label}</p>
              <p className="text-xs text-[#686159] mt-0.5">{age.sub}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function BrandStorySection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-[#F3EDE3] rounded-3xl overflow-hidden border border-[#E6DDD0]">
        <div className="lg:col-span-6 h-full min-h-[340px] sm:min-h-[440px]">
          <img
            src="/images/story-atelier.jpg"
            alt="LOOMCUB organic cotton and linen textures"
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-6 p-7 sm:p-12 lg:p-14 space-y-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">
            The LOOMCUB Atelier
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-medium leading-[1.1]">
            Crafted for childhood’s quiet magic and wild curiosity.
          </h2>
          <p className="text-sm sm:text-base text-[#686159] leading-relaxed">
            Born from a wish to replace stiff synthetics and noisy prints with calm, heirloom-worthy clothing, LOOMCUB weaves GOTS-certified organic cotton and European flax linen into silhouettes that breathe, stretch, and soften over time.
          </p>
          <p className="text-sm sm:text-base text-[#686159] leading-relaxed">
            Every coconut button, flatlock seam, and botanical dye is tested for sensitive skin—so children feel free to run barefoot through sunlit rooms, and parents feel proud to pass every piece down.
          </p>
          <div className="pt-2">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#3A3530] transition-colors"
            >
              Read Our Story <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BrandBenefitsSection() {
  return (
    <section className="border-y border-[#E6DDD0] bg-[#FAF7F2] py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="flex flex-col items-start gap-3 p-5 rounded-2xl bg-[#F3EDE3]/60 border border-[#E6DDD0]/80"
              >
                <div className="w-10 h-10 rounded-full bg-[#FAF7F2] border border-[#E6DDD0] flex items-center justify-center text-[#1C1A18]">
                  <Icon className="w-4.5 h-4.5 stroke-[1.7]" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#1C1A18]">{b.title}</h3>
                <p className="text-xs text-[#686159] leading-relaxed">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function InstagramGallerySection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#686159] mb-2">
            Styled by Our Community
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight">
            In the Wild · @loomcub.atelier
          </h2>
        </div>
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#1C1A18] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#1C1A18] hover:text-[#FAF7F2] transition-colors self-start sm:self-auto"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
          </svg>
          Follow @loomcub.atelier
        </a>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {LOOKBOOK_POSTS.map((post, i) => (
          <Link
            key={i}
            href={post.href}
            className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#F3EDE3]"
          >
            <img
              src={post.img}
              alt={post.caption}
              loading="lazy"
              className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-108"
            />
            <div className="absolute inset-0 bg-[#1C1A18]/55 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3.5 text-[#FAF7F2]">
              <p className="text-[11px] leading-snug line-clamp-2 mb-2">{post.caption}</p>
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-1">
                Shop Look <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please enter a valid email");
      } else {
        setMessage(data.message);
        setEmail("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8">
      <div className="rounded-3xl bg-[#EFE7DB] border border-[#DECFC0] px-6 py-12 sm:px-14 sm:py-16 text-center space-y-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B8735B]">
          Private Invitations & First Drops
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl font-medium">
          Join the Little Things Club
        </h2>
        <p className="text-sm sm:text-base text-[#686159] max-w-lg mx-auto">
          Receive early access to small-batch linen capsules, birthday gifting notes, and 10% off your first order with code{" "}
          <span className="font-semibold text-[#1C1A18]">WELCOME10</span>.
        </p>

        <form onSubmit={handleSubmit} className="max-w-md mx-auto flex flex-col sm:flex-row gap-2.5 pt-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="flex-1 px-5 py-3.5 rounded-full bg-[#FAF7F2] border border-[#D3C7B6] text-sm focus:outline-none focus:border-[#1C1A18]"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-7 py-3.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#3A3530] transition-colors disabled:opacity-60"
          >
            {loading ? "Joining..." : "Join Club"}
          </button>
        </form>

        {message && (
          <p className="inline-flex items-center gap-1.5 text-sm text-[#4F624A] font-medium">
            <CheckCircle2 className="w-4 h-4" /> {message}
          </p>
        )}
        {error && <p className="text-sm text-[#B8735B]">{error}</p>}
      </div>
    </section>
  );
}
