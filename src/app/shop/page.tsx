import { Suspense } from "react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";

export const metadata: Metadata = {
  title: "Shop All Kidswear",
  description:
    "Explore LOOMCUB's complete collection of organic cotton & European linen kids fashion for ages 0–12 years.",
};

async function getCategories() {
  "use cache";
  cacheLife("hours");
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });
}

async function ShopContent() {
  const categories = await getCategories();
  return <ShopCatalogClient categories={categories} />;
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-[#686159]">
          Loading LOOMCUB catalog...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
