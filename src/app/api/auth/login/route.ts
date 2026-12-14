import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCartSessionId, setSessionCookie, verifyPassword } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

const loginSchema = z.object({
  email: z.string().email("Valid email required"),
  password: z.string().min(1, "Password required"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = loginSchema.parse(body);
    const email = data.email.trim().toLowerCase();

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await verifyPassword(data.password, user.passwordHash))) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    // Merge guest cart into authenticated cart cleanly
    const cartSid = await getCartSessionId();
    if (cartSid) {
      const guestItems = await prisma.cartItem.findMany({ where: { sessionId: cartSid, userId: null } });
      for (const guestItem of guestItems) {
        const existingUserItem = await prisma.cartItem.findFirst({
          where: { userId: user.id, variantId: guestItem.variantId },
        });
        if (existingUserItem) {
          await prisma.cartItem.update({
            where: { id: existingUserItem.id },
            data: { quantity: existingUserItem.quantity + guestItem.quantity },
          });
          await prisma.cartItem.delete({ where: { id: guestItem.id } });
        } else {
          await prisma.cartItem.update({
            where: { id: guestItem.id },
            data: { userId: user.id, sessionId: null },
          });
        }
      }
    }

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
