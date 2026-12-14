import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendTransactionalEmail } from "@/lib/email";
import { handleApiError } from "@/lib/api-utils";

const schema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export async function POST(req: Request) {
  try {
    const { email } = schema.parse(await req.json());
    const normalized = email.trim().toLowerCase();

    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email: normalized },
    });

    if (existing) {
      return NextResponse.json({
        message: "You're already part of the Little Things Club!",
        alreadySubscribed: true,
      });
    }

    await prisma.newsletterSubscriber.create({ data: { email: normalized } });
    await sendTransactionalEmail({
      to: normalized,
      subject: "Welcome to the Little Things Club — Enjoy 10% off (WELCOME10)",
      preview: "Thank you for joining LOOMCUB's circle.",
    });

    return NextResponse.json(
      { message: "Welcome to the Little Things Club! Use code WELCOME10 for 10% off." },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
