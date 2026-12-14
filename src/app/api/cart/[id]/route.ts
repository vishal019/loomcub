import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCartSessionId, getCurrentUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

async function getOwnedItem(id: string) {
  const user = await getCurrentUser();
  const sessionId = user ? null : await getCartSessionId();
  const item = await prisma.cartItem.findUnique({ where: { id } });
  if (!item) return { item: null, user, sessionId };
  const owned = user ? item.userId === user.id : item.sessionId === sessionId;
  return { item: owned ? item : null, user, sessionId };
}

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

const patchSchema = z.object({
  quantity: z.number().int().min(1).max(20).optional(),
  variantId: z.string().min(1).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { item, user, sessionId } = await getOwnedItem(id);
    if (!item) {
      return NextResponse.json({ error: "Cart item not found" }, { status: 404 });
    }

    const body = await req.json();
    const data = patchSchema.parse(body);

    const targetVariantId = data.variantId ?? item.variantId;
    const targetVariant = await prisma.productVariant.findUnique({ where: { id: targetVariantId } });
    if (!targetVariant || targetVariant.productId !== item.productId) {
      return NextResponse.json({ error: "Variant not found" }, { status: 404 });
    }

    const nextQty = data.quantity ?? item.quantity;
    if (nextQty > targetVariant.stock) {
      return NextResponse.json(
        { error: `Only ${targetVariant.stock} units available in stock` },
        { status: 400 }
      );
    }

    await prisma.cartItem.update({
      where: { id: item.id },
      data: {
        quantity: nextQty,
        variantId: targetVariantId,
      },
    });

    const items = await fetchCartItems(user?.id, sessionId);
    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { item, user, sessionId } = await getOwnedItem(id);
    if (!item) {
      return NextResponse.json({ error: "Cart item not found" }, { status: 404 });
    }

    await prisma.cartItem.delete({ where: { id: item.id } });
    const items = await fetchCartItems(user?.id, sessionId);
    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}
