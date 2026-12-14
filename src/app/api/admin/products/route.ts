import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { Gender } from "@prisma/client";

export async function GET() {
  try {
    await requireAdmin();
    const [products, categories, collections] = await Promise.all([
      prisma.product.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          category: true,
          images: { orderBy: { sortOrder: "asc" } },
          variants: true,
          collections: { include: { collection: true } },
        },
      }),
      prisma.category.findMany({ orderBy: { name: "asc" } }),
      prisma.collection.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);
    return NextResponse.json({ products, categories, collections });
  } catch (err) {
    return handleApiError(err);
  }
}

const variantInput = z.object({
  id: z.string().optional(),
  size: z.string().min(1),
  colorName: z.string().min(1),
  colorHex: z.string().min(4),
  sku: z.string().min(2),
  stock: z.number().int().min(0),
  priceOverride: z.number().int().positive().nullable().optional(),
});

const productSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  shortDescription: z.string().min(5),
  description: z.string().min(10),
  materialCare: z.string().min(5),
  price: z.number().int().positive(),
  compareAtPrice: z.number().int().positive().nullable().optional(),
  gender: z.enum(["BOYS", "GIRLS", "UNISEX"]),
  ageGroups: z.array(z.string()).min(1),
  categoryId: z.string().min(1),
  collectionIds: z.array(z.string()).default([]),
  isNewArrival: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  images: z.array(z.object({ url: z.string().min(1), alt: z.string().default("LOOMCUB garment") })).min(1),
  variants: z.array(variantInput).min(1),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const data = productSchema.parse(await req.json());

    const product = await prisma.product.create({
      data: {
        name: data.name.trim(),
        slug: data.slug.trim().toLowerCase(),
        shortDescription: data.shortDescription.trim(),
        description: data.description.trim(),
        materialCare: data.materialCare.trim(),
        price: data.price,
        compareAtPrice: data.compareAtPrice ?? null,
        gender: data.gender as Gender,
        ageGroups: JSON.stringify(data.ageGroups),
        categoryId: data.categoryId,
        isNewArrival: data.isNewArrival,
        isBestSeller: data.isBestSeller,
        isFeatured: data.isFeatured,
        isActive: data.isActive,
        images: {
          create: data.images.map((img, i) => ({
            url: img.url,
            alt: img.alt || data.name,
            sortOrder: i,
          })),
        },
        variants: {
          create: data.variants.map((v) => ({
            size: v.size,
            colorName: v.colorName,
            colorHex: v.colorHex,
            sku: v.sku,
            stock: v.stock,
            priceOverride: v.priceOverride ?? null,
          })),
        },
        collections: {
          create: data.collectionIds.map((collectionId) => ({ collectionId })),
        },
      },
      include: { category: true, images: true, variants: true, collections: true },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
