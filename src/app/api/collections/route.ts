import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const [collections, categories, banners] = await Promise.all([
      prisma.collection.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.category.findMany({ orderBy: { name: "asc" } }),
      prisma.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    ]);
    return NextResponse.json({ collections, categories, banners });
  } catch (err) {
    return handleApiError(err);
  }
}
