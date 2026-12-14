import crypto from "crypto";

export interface RazorpayOrderResult {
  id: string;
  amount: number;
  currency: string;
  mode: "live" | "test";
  keyId: string;
}

export async function createRazorpayOrder(
  amountInRupees: number,
  receipt: string
): Promise<RazorpayOrderResult> {
  const keyId = process.env.RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  const amountPaise = Math.round(amountInRupees * 100);

  if (keyId && keySecret) {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Razorpay order creation failed: ${errorText}`);
    }

    const data = (await response.json()) as {
      id: string;
      amount: number;
      currency: string;
    };

    return {
      id: data.id,
      amount: data.amount,
      currency: data.currency,
      mode: "live",
      keyId,
    };
  }

  // Deterministic verifiable test gateway order when live keys aren't configured
  const orderId = `order_loom_${crypto.randomBytes(8).toString("hex")}`;
  return {
    id: orderId,
    amount: amountPaise,
    currency: "INR",
    mode: "test",
    keyId: "rzp_test_loomcub_sandbox",
  };
}

export function generateTestPaymentSignature(razorpayOrderId: string, razorpayPaymentId: string): string {
  const secret = process.env.RAZORPAY_KEY_SECRET || "loomcub_test_razorpay_secret";
  return crypto
    .createHmac("sha256", secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
}

export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET || "loomcub_test_razorpay_secret";
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(razorpaySignature, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
