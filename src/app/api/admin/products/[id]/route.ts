import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { Gender } from "@prisma/client";

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  shortDescription: z.string().min(5).optional(),
  description: z.string().min(10).optional(),
  materialCare: z.string().min(5).optional(),
  price: z.number().int().positive().optional(),
  compareAtPrice: z.number().int().positive().nullable().optional(),
  gender: z.enum(["BOYS", "GIRLS", "UNISEX"]).optional(),
  ageGroups: z.array(z.string()).optional(),
  categoryId: z.string().optional(),
  collectionIds: z.array(z.string()).optional(),
  isNewArrival: z.boolean().optional(),
  isBestSeller: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  images: z.array(z.object({ url: z.string().min(1), alt: z.string().default("LOOMCUB") })).optional(),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        size: z.string().min(1),
        colorName: z.string().min(1),
        colorHex: z.string().min(4),
        sku: z.string().min(2),
        stock: z.number().int().min(0),
        priceOverride: z.number().int().positive().nullable().optional(),
      })
    )
    .optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const data = updateSchema.parse(await req.json());

    const product = await prisma.$transaction(async (tx) => {
      if (data.images) {
        await tx.productImage.deleteMany({ where: { productId: id } });
      }
      if (data.collectionIds) {
        await tx.productCollection.deleteMany({ where: { productId: id } });
      }
      if (data.variants) {
        await tx.productVariant.deleteMany({ where: { productId: id } });
      }

      return tx.product.update({
        where: { id },
        data: {
          ...(data.name !== undefined ? { name: data.name.trim() } : {}),
          ...(data.shortDescription !== undefined ? { shortDescription: data.shortDescription.trim() } : {}),
          ...(data.description !== undefined ? { description: data.description.trim() } : {}),
          ...(data.materialCare !== undefined ? { materialCare: data.materialCare.trim() } : {}),
          ...(data.price !== undefined ? { price: data.price } : {}),
          ...(data.compareAtPrice !== undefined ? { compareAtPrice: data.compareAtPrice } : {}),
          ...(data.gender !== undefined ? { gender: data.gender as Gender } : {}),
          ...(data.ageGroups !== undefined ? { ageGroups: JSON.stringify(data.ageGroups) } : {}),
          ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
          ...(data.isNewArrival !== undefined ? { isNewArrival: data.isNewArrival } : {}),
          ...(data.isBestSeller !== undefined ? { isBestSeller: data.isBestSeller } : {}),
          ...(data.isFeatured !== undefined ? { isFeatured: data.isFeatured } : {}),
          ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
          ...(data.images
            ? {
                images: {
                  create: data.images.map((img, i) => ({
                    url: img.url,
                    alt: img.alt,
                    sortOrder: i,
                  })),
                },
              }
            : {}),
          ...(data.collectionIds
            ? {
                collections: {
                  create: data.collectionIds.map((collectionId) => ({ collectionId })),
                },
              }
            : {}),
          ...(data.variants
            ? {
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
              }
            : {}),
        },
        include: {
          category: true,
          images: true,
          variants: true,
          collections: { include: { collection: true } },
        },
      });
    });

    return NextResponse.json({ product });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
