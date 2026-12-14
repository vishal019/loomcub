import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCartSessionId, hashPassword, setSessionCookie } from "@/lib/auth";
import { sendTransactionalEmail } from "@/lib/email";
import { handleApiError } from "@/lib/api-utils";

const registerSchema = z.object({
  name: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = registerSchema.parse(body);
    const email = data.email.trim().toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const passwordHash = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        name: data.name.trim(),
        email,
        phone: data.phone?.trim() || null,
        passwordHash,
        role: "CUSTOMER",
      },
      select: { id: true, name: true, email: true, phone: true, role: true },
    });

    // Merge guest cart items if present
    const cartSid = await getCartSessionId();
    if (cartSid) {
      await prisma.cartItem.updateMany({
        where: { sessionId: cartSid, userId: null },
        data: { userId: user.id, sessionId: null },
      });
    }

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    await sendTransactionalEmail({
      to: user.email,
      subject: "Welcome to LOOMCUB — Little Styles. Big Adventures.",
      preview: `Hi ${user.name}, your LOOMCUB account is ready.`,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
