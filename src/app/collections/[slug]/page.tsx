import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const collection = await prisma.collection.findUnique({ where: { slug } });
  if (!collection) return { title: "Collection" };
  return {
    title: collection.name,
    description: collection.description || collection.subtitle || "Explore LOOMCUB collection.",
  };
}

async function CollectionView({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [collection, categories] = await Promise.all([
    prisma.collection.findUnique({ where: { slug } }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  if (!collection) {
    notFound();
  }

  return (
    <div>
      <section className="relative bg-[#EFE7DB] border-b border-[#E6DDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">
              LOOMCUB Curated Edit
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl font-medium">{collection.name}</h1>
            {collection.subtitle && (
              <p className="text-base sm:text-lg text-[#1C1A18] font-medium">{collection.subtitle}</p>
            )}
            {collection.description && (
              <p className="text-sm text-[#686159] max-w-xl leading-relaxed">{collection.description}</p>
            )}
          </div>
          <div className="md:col-span-5">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#D3C7B6] bg-[#F3EDE3]">
              <img
                src={collection.image}
                alt={collection.name}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      <ShopCatalogClient
        categories={categories}
        lockedCollection={collection.slug}
        pageTitle={collection.name}
        pageSubtitle={collection.description || "Curated small-batch organic kidswear."}
      />
    </div>
  );
}

export default function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-[#686159]">
          Loading collection...
        </div>
      }
    >
      <CollectionView params={params} />
    </Suspense>
  );
}
