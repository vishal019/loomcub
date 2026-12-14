import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { sendTransactionalEmail } from "@/lib/email";
import { handleApiError } from "@/lib/api-utils";

const forgotSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email } = forgotSchema.parse(body);
    const normalized = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({ where: { email: normalized } });
    if (!user) {
      return NextResponse.json({
        message: "If an account exists for that email, a password reset link has been sent.",
      });
    }

    const token = crypto.randomBytes(24).toString("hex");
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: token,
        resetTokenExpires: new Date(Date.now() + 1000 * 60 * 60),
      },
    });

    await sendTransactionalEmail({
      to: normalized,
      subject: "Reset your LOOMCUB password",
      preview: `Use token ${token} to reset your password within 1 hour.`,
    });

    return NextResponse.json({
      message: "Password reset instructions have been sent to your email.",
      demoResetToken: process.env.NODE_ENV !== "production" ? token : undefined,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

const resetSchema = z.object({
  token: z.string().min(10),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
});

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { token, newPassword } = resetSchema.parse(body);

    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpires: { gt: new Date() },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Reset link is invalid or expired" }, { status: 400 });
    }

    const passwordHash = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpires: null,
      },
    });

    return NextResponse.json({ message: "Password updated successfully. You may now sign in." });
  } catch (err) {
    return handleApiError(err);
  }
}
