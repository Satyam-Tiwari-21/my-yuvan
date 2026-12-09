import "server-only";
import { site } from "@/data/site";
import { formatINR } from "@/lib/utils";
import { getStore } from "../db";
import {
  capturePayment,
  fetchOrder,
  fetchOrderPayments,
  RazorpayError,
  type RazorpayOrder,
  type RazorpayPayment,
} from "./razorpay";

/** Joining fee + first year, in paise (₹1 = 100). Prices come from data/site.ts. */
export function membershipFeePaise(): number {
  return (site.membership.joiningFee + site.membership.annualFee) * 100;
}

const methodLabel = (m: string | null) =>
  m ? ({ upi: "UPI", card: "card", netbanking: "net banking", wallet: "wallet", emi: "EMI" }[m] ?? m) : "online";

export type RecordResult = "paid" | "already-paid" | "unknown-order" | "mismatch" | "not-captured";

/**
 * Record a Razorpay payment against one of our orders. Called from the browser hand-off
 * (after checking Checkout's signature) and from the webhook (after checking its signature),
 * so the same payment may arrive twice: only the first one updates the membership.
 */
export async function recordPayment(orderId: string, payment: RazorpayPayment): Promise<RecordResult> {
  const store = await getStore();
  const rec = await store.getPayment(orderId);
  if (!rec) return "unknown-order";
  if (payment.order_id !== orderId || payment.amount !== rec.amount || payment.currency !== rec.currency) {
    console.error(`[payments] ${payment.id} does not match order ${orderId}; not recorded.`);
    return "mismatch";
  }
  if (rec.status === "paid") return "already-paid";

  let status = payment.status;
  if (status === "authorized") {
    // Automatic capture is off in the Razorpay dashboard: capture it so the money is actually collected.
    status = (await capturePayment(payment.id, payment.amount, payment.currency)).status;
  }
  if (status !== "captured") return "not-captured";

  const changed = await store.markPaymentPaid(orderId, payment.id, payment.method);
  if (!changed) return "already-paid";

  if (rec.purpose === "membership") {
    const m = await store.getMembership(rec.submissionId);
    if (m) {
      await store.saveMembership(rec.submissionId, {
        stage: m.stage,
        chapter: m.chapter,
        validUntil: m.validUntil,
        feeStatus: "paid",
        reviewAt: m.reviewAt,
      });
    }
    await store.addNote(
      rec.submissionId,
      "Razorpay",
      `Membership fee paid online: ${formatINR(rec.amount / 100)} by ${methodLabel(payment.method)} (payment ${payment.id}).`,
    );
  }
  return "paid";
}

/**
 * Safety net for a payment that went through but never reached us (the browser closed before
 * Checkout handed back, and no webhook arrived): ask Razorpay about this submission's open
 * orders before starting a new one, so nobody is asked to pay twice.
 * Returns true if an earlier payment was found and recorded.
 */
export async function reconcileOpenOrders(submissionId: string): Promise<boolean> {
  const store = await getStore();
  const open = (await store.listPayments(submissionId)).filter((p) => p.status === "created").slice(0, 3);
  let found = false;
  for (const p of open) {
    const order = await fetchOrderIfKnown(p.orderId);
    if (!order || order.status !== "paid") continue;
    const captured = (await fetchOrderPayments(p.orderId)).find((x) => x.status === "captured");
    if (captured && (await recordPayment(p.orderId, captured)) === "paid") found = true;
  }
  return found;
}

/**
 * An order Razorpay no longer knows under the current keys (made in Test mode before the
 * switch to Live, or under keys since replaced) cannot have been paid on this account, so
 * it must not block a new payment. Any other error (network, Razorpay down) still throws:
 * then we can't rule out an earlier payment, and never risk charging twice.
 */
async function fetchOrderIfKnown(orderId: string): Promise<RazorpayOrder | null> {
  try {
    return await fetchOrder(orderId);
  } catch (e) {
    if (e instanceof RazorpayError && (e.status === 400 || e.status === 404) && /does not exist|not found/i.test(e.message)) {
      console.warn(`[payments] skipping ${orderId}: Razorpay doesn't know it under the current keys.`);
      return null;
    }
    throw e;
  }
}
