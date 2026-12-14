export interface EmailPayload {
  to: string;
  subject: string;
  preview: string;
}

export async function sendTransactionalEmail(payload: EmailPayload) {
  // In production, plug into Resend / Postmark / SES via environment keys
  if (process.env.NODE_ENV !== "test") {
    console.info(`[LOOMCUB Email] To: ${payload.to} | Subject: ${payload.subject} | ${payload.preview}`);
  }
  return { queued: true, to: payload.to };
}
