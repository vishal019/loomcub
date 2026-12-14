import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Leaf, HeartHandshake, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description: "The story behind LOOMCUB — crafting GOTS-certified organic kidswear for little styles and big adventures.",
};

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-18 space-y-16">
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B8735B]">
          Our Philosophy
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl font-medium leading-tight">
          Clothing that honours the quiet wonder of childhood.
        </h1>
        <p className="text-base text-[#686159] leading-relaxed">
          LOOMCUB was founded in Mumbai with a singular conviction: children deserve garments crafted with the same design integrity, tactile luxury, and breathability as the finest adult ateliers.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-center rounded-3xl bg-[#F3EDE3] border border-[#E6DDD0] overflow-hidden">
        <img
          src="/images/story-atelier.jpg"
          alt="LOOMCUB organic fabrics and buttons"
          className="w-full h-full min-h-[340px] object-cover"
        />
        <div className="p-8 sm:p-12 space-y-5">
          <h2 className="font-serif text-3xl sm:text-4xl font-medium">Woven Slow. Built to Hand Down.</h2>
          <p className="text-sm text-[#686159] leading-relaxed">
            Every LOOMCUB garment begins with GOTS-certified organic cotton and breathable European flax linen. We avoid harsh optical brighteners, synthetic coatings, and scratchy neck tags—choosing coconut-shell buttons, enzyme washes, and generous growth-friendly cuts instead.
          </p>
          <p className="text-sm text-[#686159] leading-relaxed">
            Our muted earth palette—oatmeal, sage, dusty rose, cloud ivory, and terracotta—encourages calm mix-and-match capsule dressing across siblings and seasons.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em]"
          >
            Explore the Wardrobe <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-6">
        <div className="p-7 rounded-3xl bg-[#EEF1EC] border border-[#E6DDD0] space-y-3">
          <Leaf className="w-6 h-6 text-[#4F624A]" />
          <h3 className="font-serif text-2xl font-medium">100% Natural Fibres</h3>
          <p className="text-sm text-[#686159]">Zero polyester against young skin—only breathable organic cotton, waffle knits, and flax linen.</p>
        </div>
        <div className="p-7 rounded-3xl bg-[#F3EDE3] border border-[#E6DDD0] space-y-3">
          <Sparkles className="w-6 h-6 text-[#B8735B]" />
          <h3 className="font-serif text-2xl font-medium">Small-Batch Tailoring</h3>
          <p className="text-sm text-[#686159]">Produced ethically in small artisan runs with fair wages and zero overproduction waste.</p>
        </div>
        <div className="p-7 rounded-3xl bg-[#F5EBE7] border border-[#E6DDD0] space-y-3">
          <HeartHandshake className="w-6 h-6 text-[#B8735B]" />
          <h3 className="font-serif text-2xl font-medium">Heirloom Durability</h3>
          <p className="text-sm text-[#686159]">Reinforced seams and pre-washed textures designed to outlast countless playground adventures.</p>
        </div>
      </div>
    </div>
  );
}
