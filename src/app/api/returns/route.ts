import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

const returnSchema = z.object({
  orderId: z.string().min(1),
  type: z.enum(["RETURN", "EXCHANGE"]),
  reason: z.string().min(5, "Please describe the reason for return or exchange"),
  requestedSize: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const returns = await prisma.returnRequest.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: { order: { select: { orderNumber: true, totalAmount: true } } },
    });
    return NextResponse.json({ returns });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const data = returnSchema.parse(await req.json());

    const order = await prisma.order.findUnique({ where: { id: data.orderId } });
    if (!order || order.userId !== user.id) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const request = await prisma.returnRequest.create({
      data: {
        orderId: order.id,
        userId: user.id,
        type: data.type,
        reason: data.reason.trim(),
        requestedSize: data.requestedSize?.trim() || null,
      },
    });

    return NextResponse.json({ returnRequest: request }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
