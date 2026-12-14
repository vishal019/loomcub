import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma, Gender } from "@prisma/client";
import { handleApiError } from "@/lib/api-utils";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const collection = searchParams.get("collection");
    const gender = searchParams.get("gender");
    const ageGroup = searchParams.get("ageGroup");
    const size = searchParams.get("size");
    const color = searchParams.get("color");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const q = searchParams.get("q")?.trim();
    const sort = searchParams.get("sort") || "newest";
    const newArrival = searchParams.get("newArrival");
    const bestSeller = searchParams.get("bestSeller");
    const featured = searchParams.get("featured");
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(48, Math.max(1, Number(searchParams.get("limit") || 12)));

    const where: Prisma.ProductWhereInput = { isActive: true };

    if (category) {
      where.category = { slug: category };
    }
    if (collection) {
      where.collections = { some: { collection: { slug: collection } } };
    }
    if (gender && ["BOYS", "GIRLS", "UNISEX"].includes(gender.toUpperCase())) {
      where.gender = gender.toUpperCase() as Gender;
    }
    if (ageGroup) {
      where.ageGroups = { contains: ageGroup };
    }
    if (newArrival === "true") {
      where.isNewArrival = true;
    }
    if (bestSeller === "true") {
      where.isBestSeller = true;
    }
    if (featured === "true") {
      where.isFeatured = true;
    }
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }
    if (size || color) {
      where.variants = {
        some: {
          ...(size ? { size } : {}),
          ...(color ? { colorName: { contains: color } } : {}),
          stock: { gt: 0 },
        },
      };
    }
    if (q) {
      where.OR = [
        { name: { contains: q } },
        { shortDescription: { contains: q } },
        { description: { contains: q } },
      ];
    }

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      sort === "price_asc"
        ? { price: "asc" }
        : sort === "price_desc"
          ? { price: "desc" }
          : sort === "popular"
            ? { isBestSeller: "desc" }
            : { createdAt: "desc" };

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { sortOrder: "asc" } },
          variants: { orderBy: { size: "asc" } },
          collections: { include: { collection: { select: { name: true, slug: true } } } },
        },
      }),
    ]);

    return NextResponse.json({
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
