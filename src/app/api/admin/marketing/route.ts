import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { BannerPlacement, DiscountType } from "@prisma/client";

export async function GET() {
  try {
    await requireAdmin();
    const [coupons, banners, subscribers, messages] = await Promise.all([
      prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.banner.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }),
    ]);
    return NextResponse.json({ coupons, banners, subscribers, messages });
  } catch (err) {
    return handleApiError(err);
  }
}

const marketingSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create_coupon"),
    code: z.string().min(3),
    description: z.string().min(3),
    discountType: z.enum(["PERCENTAGE", "FIXED"]),
    discountValue: z.number().int().positive(),
    minOrderAmount: z.number().int().min(0).default(0),
    maxDiscount: z.number().int().positive().nullable().optional(),
  }),
  z.object({
    action: z.literal("toggle_coupon"),
    id: z.string().min(1),
    isActive: z.boolean(),
  }),
  z.object({
    action: z.literal("delete_coupon"),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("create_banner"),
    title: z.string().min(3),
    subtitle: z.string().optional().nullable(),
    badgeText: z.string().optional().nullable(),
    ctaText: z.string().optional().nullable(),
    ctaLink: z.string().optional().nullable(),
    placement: z.enum(["ANNOUNCEMENT", "HERO", "PROMO"]),
  }),
  z.object({
    action: z.literal("toggle_banner"),
    id: z.string().min(1),
    isActive: z.boolean(),
  }),
  z.object({
    action: z.literal("delete_banner"),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("create_category"),
    name: z.string().min(2),
    slug: z.string().min(2),
    description: z.string().optional(),
  }),
  z.object({
    action: z.literal("create_collection"),
    name: z.string().min(2),
    slug: z.string().min(2),
    subtitle: z.string().optional(),
    image: z.string().default("/images/collection-essentials.jpg"),
  }),
]);

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = marketingSchema.parse(await req.json());

    switch (body.action) {
      case "create_coupon": {
        const coupon = await prisma.coupon.create({
          data: {
            code: body.code.trim().toUpperCase(),
            description: body.description.trim(),
            discountType: body.discountType as DiscountType,
            discountValue: body.discountValue,
            minOrderAmount: body.minOrderAmount,
            maxDiscount: body.maxDiscount ?? null,
          },
        });
        return NextResponse.json({ coupon }, { status: 201 });
      }
      case "toggle_coupon": {
        const coupon = await prisma.coupon.update({
          where: { id: body.id },
          data: { isActive: body.isActive },
        });
        return NextResponse.json({ coupon });
      }
      case "delete_coupon": {
        await prisma.coupon.delete({ where: { id: body.id } });
        return NextResponse.json({ ok: true });
      }
      case "create_banner": {
        const banner = await prisma.banner.create({
          data: {
            title: body.title.trim(),
            subtitle: body.subtitle?.trim() || null,
            badgeText: body.badgeText?.trim() || null,
            ctaText: body.ctaText?.trim() || null,
            ctaLink: body.ctaLink?.trim() || null,
            placement: body.placement as BannerPlacement,
          },
        });
        return NextResponse.json({ banner }, { status: 201 });
      }
      case "toggle_banner": {
        const banner = await prisma.banner.update({
          where: { id: body.id },
          data: { isActive: body.isActive },
        });
        return NextResponse.json({ banner });
      }
      case "delete_banner": {
        await prisma.banner.delete({ where: { id: body.id } });
        return NextResponse.json({ ok: true });
      }
      case "create_category": {
        const category = await prisma.category.create({
          data: {
            name: body.name.trim(),
            slug: body.slug.trim().toLowerCase(),
            description: body.description?.trim() || null,
          },
        });
        return NextResponse.json({ category }, { status: 201 });
      }
      case "create_collection": {
        const collection = await prisma.collection.create({
          data: {
            name: body.name.trim(),
            slug: body.slug.trim().toLowerCase(),
            subtitle: body.subtitle?.trim() || null,
            image: body.image,
          },
        });
        return NextResponse.json({ collection }, { status: 201 });
      }
    }
  } catch (err) {
    return handleApiError(err);
  }
}
