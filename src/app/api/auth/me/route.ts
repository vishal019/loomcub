import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, requireUser, setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/api-utils";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

const updateProfileSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().max(20).optional().nullable(),
});

export async function PATCH(req: Request) {
  try {
    const current = await requireUser();
    const body = await req.json();
    const data = updateProfileSchema.parse(body);

    const updated = await prisma.user.update({
      where: { id: current.id },
      data: {
        name: data.name.trim(),
        phone: data.phone?.trim() || null,
      },
      select: { id: true, name: true, email: true, phone: true, role: true },
    });

    await setSessionCookie({
      userId: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
