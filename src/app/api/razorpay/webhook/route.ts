import { recordPayment } from "@/server/payments/membership";
import { verifyWebhookSignature, type RazorpayPayment } from "@/server/payments/razorpay";

/**
 * POST /api/razorpay/webhook
 * Razorpay calls this when a payment is captured, so a payment is recorded even if the
 * member closed the browser before Checkout handed back. Set it up in the Razorpay
 * dashboard (Settings → Webhooks) with the events "payment.captured" and "order.paid",
 * and the same secret as RAZORPAY_WEBHOOK_SECRET.
 */

type WebhookEvent = {
  event?: string;
  payload?: { payment?: { entity?: RazorpayPayment } };
};

export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  if (!verifyWebhookSignature(raw, signature)) {
    return Response.json({ ok: false, error: "invalid signature" }, { status: 400 });
  }

  let body: WebhookEvent;
  try {
    body = JSON.parse(raw) as WebhookEvent;
  } catch {
    return Response.json({ ok: false, error: "invalid body" }, { status: 400 });
  }

  const payment = body.payload?.payment?.entity;
  if ((body.event === "payment.captured" || body.event === "order.paid") && payment?.order_id) {
    try {
      const result = await recordPayment(payment.order_id, payment);
      console.info(`[payments] webhook ${body.event} ${payment.id}: ${result}`);
    } catch (e) {
      console.error("[payments] webhook failed:", e);
      return Response.json({ ok: false }, { status: 500 }); // Razorpay retries
    }
  }
  // Other events, and orders that aren't ours, are acknowledged so Razorpay stops retrying.
  return Response.json({ ok: true });
}
