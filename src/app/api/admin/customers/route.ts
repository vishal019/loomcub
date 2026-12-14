import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { Role } from "@prisma/client";

export async function GET() {
  try {
    await requireAdmin();
    const customers = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
        orders: {
          select: {
            id: true,
            orderNumber: true,
            totalAmount: true,
            orderStatus: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });
    return NextResponse.json({ customers });
  } catch (err) {
    return handleApiError(err);
  }
}

const roleSchema = z.object({
  id: z.string().min(1),
  role: z.enum(["CUSTOMER", "ADMIN"]),
});

export async function PATCH(req: Request) {
  try {
    const current = await requireAdmin();
    const { id, role } = roleSchema.parse(await req.json());
    if (id === current.id) {
      return NextResponse.json({ error: "Cannot change your own role" }, { status: 400 });
    }
    const user = await prisma.user.update({
      where: { id },
      data: { role: role as Role },
      select: { id: true, name: true, email: true, role: true },
    });
    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
