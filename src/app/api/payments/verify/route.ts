import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCartSessionId, getCurrentUser } from "@/lib/auth";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { createShiprocketShipmentStub } from "@/lib/shiprocket";
import { sendTransactionalEmail } from "@/lib/email";
import { handleApiError } from "@/lib/api-utils";

const verifySchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = verifySchema.parse(body);

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.razorpayOrderId !== razorpayOrderId) {
      return NextResponse.json({ error: "Order reference mismatch" }, { status: 400 });
    }

    const valid = verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!valid) {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "FAILED" },
      });
      return NextResponse.json(
        { error: "Cryptographic payment verification failed. Please contact support." },
        { status: 400 }
      );
    }

    if (order.paymentStatus === "PAID") {
      return NextResponse.json({ order });
    }

    const shipmentStub = await createShiprocketShipmentStub({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail,
      shippingLine1: order.shippingLine1,
      shippingCity: order.shippingCity,
      shippingState: order.shippingState,
      shippingPincode: order.shippingPincode,
      totalAmount: order.totalAmount,
      paymentMethod: order.paymentMethod,
      items: order.items.map((i) => ({
        name: i.productName,
        sku: i.variantId || i.productId,
        units: i.quantity,
        sellingPrice: i.unitPrice,
      })),
    });

    const user = await getCurrentUser();
    const sessionId = user ? null : await getCartSessionId();

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: "PAID",
          orderStatus: "CONFIRMED",
          razorpayPaymentId,
          razorpaySignature,
          trackingNumber: shipmentStub.trackingNumber,
          courierName: shipmentStub.courierName,
          shiprocketOrderId: shipmentStub.shiprocketOrderId,
        },
        include: { items: true },
      });

      for (const item of order.items) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } },
          });
        }
      }

      if (order.couponCode) {
        await tx.coupon.update({
          where: { code: order.couponCode },
          data: { usedCount: { increment: 1 } },
        });
      }

      await tx.cartItem.deleteMany({
        where: user ? { userId: user.id } : sessionId ? { sessionId } : { id: "__none__" },
      });

      return updated;
    });

    await sendTransactionalEmail({
      to: updatedOrder.customerEmail,
      subject: `LOOMCUB Payment Verified · ${updatedOrder.orderNumber}`,
      preview: `Payment of ₹${updatedOrder.totalAmount} received. Tracking: ${updatedOrder.trackingNumber}`,
    });

    return NextResponse.json({ order: updatedOrder });
  } catch (err) {
    return handleApiError(err);
  }
}
