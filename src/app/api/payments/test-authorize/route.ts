import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { generateTestPaymentSignature } from "@/lib/razorpay";
import { handleApiError } from "@/lib/api-utils";

const schema = z.object({
  razorpayOrderId: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json(
        { error: "Test gateway authorization is disabled in live Razorpay mode" },
        { status: 403 }
      );
    }

    const { razorpayOrderId } = schema.parse(await req.json());
    const razorpayPaymentId = `pay_loom_${crypto.randomBytes(6).toString("hex")}`;
    const razorpaySignature = generateTestPaymentSignature(razorpayOrderId, razorpayPaymentId);

    return NextResponse.json({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
