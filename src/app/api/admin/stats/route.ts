import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    await requireAdmin();

    const [
      totalOrders,
      pendingOrders,
      deliveredOrders,
      totalCustomers,
      ordersForRevenue,
      recentOrders,
      lowStockVariants,
      subscriberCount,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { orderStatus: { in: ["PENDING", "CONFIRMED", "PACKED", "SHIPPED"] } } }),
      prisma.order.count({ where: { orderStatus: "DELIVERED" } }),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.order.findMany({
        where: { orderStatus: { not: "CANCELLED" } },
        select: { totalAmount: true, createdAt: true, paymentStatus: true, orderStatus: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.order.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: { items: true },
      }),
      prisma.productVariant.findMany({
        where: { stock: { lte: 6 } },
        take: 8,
        include: { product: { select: { name: true, slug: true } } },
      }),
      prisma.newsletterSubscriber.count(),
    ]);

    const totalRevenue = ordersForRevenue.reduce((sum, o) => sum + o.totalAmount, 0);

    // Group revenue by day (last 7 days / recent dates)
    const dailyMap = new Map<string, { label: string; revenue: number; orders: number }>();
    for (const o of ordersForRevenue) {
      const label = o.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      const prev = dailyMap.get(label) || { label, revenue: 0, orders: 0 };
      prev.revenue += o.totalAmount;
      prev.orders += 1;
      dailyMap.set(label, prev);
    }

    return NextResponse.json({
      stats: {
        totalRevenue,
        totalOrders,
        pendingOrders,
        deliveredOrders,
        totalCustomers,
        subscriberCount,
      },
      recentOrders,
      lowStockVariants,
      salesChart: Array.from(dailyMap.values()),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
