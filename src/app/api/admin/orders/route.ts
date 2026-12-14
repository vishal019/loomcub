import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { OrderStatus, PaymentStatus, ReturnStatus } from "@prisma/client";

export async function GET() {
  try {
    await requireAdmin();
    const [orders, returns] = await Promise.all([
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        include: { items: true, returnRequests: true },
      }),
      prisma.returnRequest.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          order: { select: { orderNumber: true, customerName: true, customerEmail: true } },
        },
      }),
    ]);
    return NextResponse.json({ orders, returns });
  } catch (err) {
    return handleApiError(err);
  }
}

const patchOrderSchema = z.object({
  id: z.string().min(1),
  orderStatus: z.enum(["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"]).optional(),
  paymentStatus: z.enum(["PENDING", "PAID", "FAILED", "REFUNDED"]).optional(),
  trackingNumber: z.string().optional().nullable(),
  courierName: z.string().optional().nullable(),
  returnId: z.string().optional(),
  returnStatus: z.enum(["REQUESTED", "APPROVED", "PICKUP_SCHEDULED", "COMPLETED", "REJECTED"]).optional(),
  adminNotes: z.string().optional(),
});

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const data = patchOrderSchema.parse(await req.json());

    if (data.returnId && data.returnStatus) {
      const updatedReturn = await prisma.returnRequest.update({
        where: { id: data.returnId },
        data: {
          status: data.returnStatus as ReturnStatus,
          ...(data.adminNotes !== undefined ? { adminNotes: data.adminNotes } : {}),
        },
      });
      return NextResponse.json({ returnRequest: updatedReturn });
    }

    const updated = await prisma.order.update({
      where: { id: data.id },
      data: {
        ...(data.orderStatus ? { orderStatus: data.orderStatus as OrderStatus } : {}),
        ...(data.paymentStatus ? { paymentStatus: data.paymentStatus as PaymentStatus } : {}),
        ...(data.trackingNumber !== undefined ? { trackingNumber: data.trackingNumber } : {}),
        ...(data.courierName !== undefined ? { courierName: data.courierName } : {}),
      },
      include: { items: true, returnRequests: true },
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
