import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, getCartSessionId, getOrCreateCartSessionId } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

async function fetchCartItems(userId?: string, sessionId?: string | null) {
  if (!userId && !sessionId) return [];
  return prisma.cartItem.findMany({
    where: userId ? { userId } : { sessionId: sessionId! },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          compareAtPrice: true,
          images: { orderBy: { sortOrder: "asc" }, take: 2 },
          variants: true,
        },
      },
      variant: true,
    },
  });
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    const sessionId = user ? null : await getCartSessionId();
    const items = await fetchCartItems(user?.id, sessionId);
    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}

const addCartSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(20).default(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { productId, variantId, quantity } = addCartSchema.parse(body);

    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { product: true },
    });

    if (!variant || variant.productId !== productId || !variant.product.isActive) {
      return NextResponse.json({ error: "Selected product variant is unavailable" }, { status: 404 });
    }

    if (variant.stock < quantity) {
      return NextResponse.json(
        { error: `Only ${variant.stock} left in stock for ${variant.size} (${variant.colorName})` },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const sessionId = user ? null : await getOrCreateCartSessionId();

    const existing = await prisma.cartItem.findFirst({
      where: user
        ? { userId: user.id, variantId }
        : { sessionId: sessionId!, variantId },
    });

    if (existing) {
      const nextQty = existing.quantity + quantity;
      if (nextQty > variant.stock) {
        return NextResponse.json(
          { error: `Maximum available stock is ${variant.stock}` },
          { status: 400 }
        );
      }
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: nextQty },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          userId: user?.id ?? null,
          sessionId: user ? null : sessionId,
          productId,
          variantId,
          quantity,
        },
      });
    }

    const items = await fetchCartItems(user?.id, sessionId);
    return NextResponse.json({ items }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
