import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/api-utils";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  subject: z.string().min(3),
  message: z.string().min(10),
});

export async function POST(req: Request) {
  try {
    const data = schema.parse(await req.json());
    const saved = await prisma.contactMessage.create({
      data: {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        subject: data.subject.trim(),
        message: data.message.trim(),
      },
    });
    return NextResponse.json({ id: saved.id, message: "Thank you! Our atelier concierge will reply within 24 hours." }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
