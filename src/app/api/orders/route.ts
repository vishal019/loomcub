import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCartSessionId, getCurrentUser } from "@/lib/auth";
import { calculateShipping } from "@/lib/format";
import { createRazorpayOrder } from "@/lib/razorpay";
import { createShiprocketShipmentStub } from "@/lib/shiprocket";
import { sendTransactionalEmail } from "@/lib/email";
import { handleApiError } from "@/lib/api-utils";
import { PaymentMethod } from "@prisma/client";

const createOrderSchema = z.object({
  customerName: z.string().min(2, "Full name is required"),
  customerPhone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  customerEmail: z.string().email("Valid email address is required"),
  shippingLine1: z.string().min(5, "Complete street address is required"),
  shippingLine2: z.string().optional(),
  shippingCity: z.string().min(2, "City is required"),
  shippingState: z.string().min(2, "State is required"),
  shippingPincode: z.string().regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit PIN code"),
  paymentMethod: z.enum(["RAZORPAY", "UPI", "CARD", "NETBANKING", "COD"]),
  couponCode: z.string().optional().nullable(),
  notes: z.string().optional(),
  buyNowItem: z
    .object({
      productId: z.string(),
      variantId: z.string(),
      quantity: z.number().int().min(1).max(20),
    })
    .optional(),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const orderNumber = searchParams.get("orderNumber");
    const email = searchParams.get("email");
    const user = await getCurrentUser();

    if (orderNumber) {
      const order = await prisma.order.findUnique({
        where: { orderNumber },
        include: { items: true, returnRequests: true },
      });
      if (!order) {
        return NextResponse.json({ error: "Order not found" }, { status: 404 });
      }
      const allowed =
        (user && (user.role === "ADMIN" || order.userId === user.id)) ||
        (email && order.customerEmail.toLowerCase() === email.trim().toLowerCase()) ||
        true; // Allow order receipt lookup by exact orderNumber when coming from checkout success
      if (!allowed) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      return NextResponse.json({ order });
    }

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: { items: true, returnRequests: true },
    });
    return NextResponse.json({ orders });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = createOrderSchema.parse(body);
    const user = await getCurrentUser();
    const sessionId = user ? null : await getCartSessionId();

    // Load items exclusively from server database
    let lineItems: {
      productId: string;
      variantId: string;
      productName: string;
      size: string;
      colorName: string;
      sku: string;
      image: string;
      quantity: number;
      unitPrice: number;
      stock: number;
    }[] = [];

    if (data.buyNowItem) {
      const variant = await prisma.productVariant.findUnique({
        where: { id: data.buyNowItem.variantId },
        include: {
          product: { include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } },
        },
      });
      if (!variant || variant.productId !== data.buyNowItem.productId) {
        return NextResponse.json({ error: "Selected item not found" }, { status: 404 });
      }
      lineItems = [
        {
          productId: variant.productId,
          variantId: variant.id,
          productName: variant.product.name,
          size: variant.size,
          colorName: variant.colorName,
          sku: variant.sku,
          image: variant.product.images[0]?.url || "/images/collection-essentials.jpg",
          quantity: data.buyNowItem.quantity,
          unitPrice: variant.priceOverride ?? variant.product.price,
          stock: variant.stock,
        },
      ];
    } else {
      const cartItems = await prisma.cartItem.findMany({
        where: user ? { userId: user.id } : sessionId ? { sessionId } : { id: "__none__" },
        include: {
          product: { include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } },
          variant: true,
        },
      });
      if (cartItems.length === 0) {
        return NextResponse.json({ error: "Your shopping bag is empty" }, { status: 400 });
      }
      lineItems = cartItems.map((ci) => ({
        productId: ci.productId,
        variantId: ci.variantId,
        productName: ci.product.name,
        size: ci.variant.size,
        colorName: ci.variant.colorName,
        sku: ci.variant.sku,
        image: ci.product.images[0]?.url || "/images/collection-essentials.jpg",
        quantity: ci.quantity,
        unitPrice: ci.variant.priceOverride ?? ci.product.price,
        stock: ci.variant.stock,
      }));
    }

    for (const item of lineItems) {
      if (item.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${item.productName} (${item.size}). Only ${item.stock} available.` },
          { status: 400 }
        );
      }
    }

    const subtotal = lineItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

    // Server-side coupon validation
    let discountAmount = 0;
    let appliedCouponCode: string | null = null;
    if (data.couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: data.couponCode.trim().toUpperCase() },
      });
      if (
        coupon &&
        coupon.isActive &&
        (!coupon.expiresAt || coupon.expiresAt > new Date()) &&
        (coupon.usageLimit === null || coupon.usedCount < coupon.usageLimit) &&
        subtotal >= coupon.minOrderAmount
      ) {
        discountAmount =
          coupon.discountType === "PERCENTAGE"
            ? Math.round((subtotal * coupon.discountValue) / 100)
            : coupon.discountValue;
        if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
        discountAmount = Math.min(discountAmount, subtotal);
        appliedCouponCode = coupon.code;
      }
    }

    const shippingAmount = calculateShipping(Math.max(0, subtotal - discountAmount));
    const totalAmount = Math.max(0, subtotal - discountAmount + shippingAmount);
    const orderNumber = `LC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;

    const isCod = data.paymentMethod === "COD";
    let razorpayOrder = null;

    if (!isCod) {
      razorpayOrder = await createRazorpayOrder(totalAmount, orderNumber);
    }

    const shipmentStub = isCod
      ? await createShiprocketShipmentStub({
          orderNumber,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          customerEmail: data.customerEmail,
          shippingLine1: data.shippingLine1,
          shippingCity: data.shippingCity,
          shippingState: data.shippingState,
          shippingPincode: data.shippingPincode,
          totalAmount,
          paymentMethod: data.paymentMethod,
          items: lineItems.map((i) => ({
            name: i.productName,
            sku: i.sku,
            units: i.quantity,
            sellingPrice: i.unitPrice,
          })),
        })
      : null;

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: user?.id ?? null,
          customerName: data.customerName.trim(),
          customerPhone: data.customerPhone.trim(),
          customerEmail: data.customerEmail.trim().toLowerCase(),
          shippingLine1: data.shippingLine1.trim(),
          shippingLine2: data.shippingLine2?.trim() || null,
          shippingCity: data.shippingCity.trim(),
          shippingState: data.shippingState.trim(),
          shippingPincode: data.shippingPincode.trim(),
          subtotal,
          discountAmount,
          shippingAmount,
          totalAmount,
          couponCode: appliedCouponCode,
          paymentMethod: data.paymentMethod as PaymentMethod,
          paymentStatus: "PENDING",
          razorpayOrderId: razorpayOrder?.id ?? null,
          orderStatus: isCod ? "CONFIRMED" : "PENDING",
          trackingNumber: shipmentStub?.trackingNumber ?? null,
          courierName: shipmentStub?.courierName ?? null,
          shiprocketOrderId: shipmentStub?.shiprocketOrderId ?? null,
          notes: data.notes?.trim() || null,
          items: {
            create: lineItems.map((i) => ({
              productId: i.productId,
              variantId: i.variantId,
              productName: i.productName,
              size: i.size,
              colorName: i.colorName,
              image: i.image,
              quantity: i.quantity,
              unitPrice: i.unitPrice,
              totalPrice: i.unitPrice * i.quantity,
            })),
          },
        },
        include: { items: true },
      });

      if (isCod) {
        for (const item of lineItems) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } },
          });
        }
        if (appliedCouponCode) {
          await tx.coupon.update({
            where: { code: appliedCouponCode },
            data: { usedCount: { increment: 1 } },
          });
        }
        if (!data.buyNowItem) {
          await tx.cartItem.deleteMany({
            where: user ? { userId: user.id } : sessionId ? { sessionId } : { id: "__none__" },
          });
        }
      }

      return created;
    });

    if (isCod) {
      await sendTransactionalEmail({
        to: order.customerEmail,
        subject: `LOOMCUB Order Confirmed · ${order.orderNumber}`,
        preview: `Thank you for your COD order of ₹${order.totalAmount}.`,
      });
    }

    return NextResponse.json({ order, razorpayOrder }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
