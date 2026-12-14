import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  HeroSection,
  ShopByCollectionSection,
  NewArrivalsSection,
  BestSellersCarousel,
  ShopByAgeSection,
  BrandStorySection,
  BrandBenefitsSection,
  InstagramGallerySection,
  NewsletterSection,
} from "@/components/home/HomepageSections";

async function getHomeData() {
  "use cache";
  cacheLife("minutes");

  const [collections, newArrivals, bestSellers] = await Promise.all([
    prisma.collection.findMany({
      where: { featured: true },
      orderBy: { sortOrder: "asc" },
      take: 6,
    }),
    prisma.product.findMany({
      where: { isActive: true, isNewArrival: true },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: true,
      },
    }),
    prisma.product.findMany({
      where: { isActive: true, isBestSeller: true },
      orderBy: { createdAt: "asc" },
      take: 8,
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: true,
      },
    }),
  ]);

  return { collections, newArrivals, bestSellers };
}

async function HomeCatalogContent() {
  const { collections, newArrivals, bestSellers } = await getHomeData();

  return (
    <>
      <ShopByCollectionSection collections={collections} />
      <NewArrivalsSection products={newArrivals} />
      <BestSellersCarousel products={bestSellers} />
    </>
  );
}

function HomeCatalogSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12 animate-pulse">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-[3/4] rounded-2xl bg-[#E6DDD0]/60" />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <Suspense fallback={<HomeCatalogSkeleton />}>
        <HomeCatalogContent />
      </Suspense>
      <ShopByAgeSection />
      <BrandStorySection />
      <BrandBenefitsSection />
      <InstagramGallerySection />
      <NewsletterSection />
    </>
  );
}
