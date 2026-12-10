"use server";

import { site } from "@/data/site";
import { getStore } from "@/server/db";
import { getDashboard } from "@/server/members/dashboard";
import { readMemberSession } from "@/server/members/session";
import { membershipFeePaise, reconcileOpenOrders, recordPayment } from "@/server/payments/membership";
import {
  createOrder,
  fetchPayment,
  paymentPageUrl,
  paymentsEnabled,
  publicKeyId,
  RazorpayError,
  verifyCheckoutSignature,
} from "@/server/payments/razorpay";
import { rateLimit } from "@/server/rateLimit";

export type StartPaymentResult =
  /** Pay on the hosted Razorpay Payment Page (RAZORPAY_PAYMENT_PAGE_URL). */
  | { ok: true; mode: "page"; url: string }
  /** Pay in Razorpay Checkout on our own site. */
  | {
      ok: true;
      mode: "checkout";
      keyId: string;
      orderId: string;
      amount: number;
      currency: string;
      description: string;
      prefill: { name: string; email: string; contact: string };
    }
  | { ok: false; alreadyPaid?: boolean; notVerified?: boolean; error?: string };

const TRY_LATER = "We couldn't start the payment. Please try again in a few minutes, or call us.";

/**
 * The logged-in member's approved membership that still owes its fee, or why not.
 * Visitors who are not logged in, and members our team has not approved yet, get
 * `notVerified` (the /join page shows them a "wait for verification" message).
 */
async function payableMembership() {
  if (!(await readMemberSession())) return { notVerified: true } as const; // checked first: getDashboard would redirect
  const d = await getDashboard();
  const m = d.application?.membership;
  if (!d.application || !m || m.stage !== "approved") return { notVerified: true } as const;
  if (m.feeStatus !== "pending") return { alreadyPaid: true } as const;
  return { dashboard: d, submissionId: m.submissionId, reference: d.application.reference } as const;
}

/** Step 1: create a Razorpay order for the membership fee and hand Checkout what it needs. */
export async function startMembershipPayment(): Promise<StartPaymentResult> {
  const target = await payableMembership();
  if ("notVerified" in target) return { ok: false, notVerified: true };
  if ("alreadyPaid" in target) return { ok: false, alreadyPaid: true };
  // The hosted Payment Page wins when it is set up. Its payments are matched to the member by
  // our team (admin → membership → fee "Paid"), as Razorpay doesn't tell us whose they are.
  const pageUrl = paymentPageUrl();
  if (pageUrl) return { ok: true, mode: "page", url: pageUrl };
  if (!paymentsEnabled()) return { ok: false, error: "Online payment isn't available yet. Please call us to pay." };

  const { dashboard: d, submissionId, reference } = target;
  if (!rateLimit(`pay:${submissionId}`, 6, 10 * 60_000).ok) {
    return { ok: false, error: "Too many attempts. Please wait 10 minutes and try again." };
  }

  try {
    // A payment may have gone through without reaching us (browser closed mid-way). Never charge twice.
    if (await reconcileOpenOrders(submissionId)) return { ok: false, alreadyPaid: true };

    const amount = membershipFeePaise();
    const currency = site.membership.currency;
    const order = await createOrder({
      amount,
      currency,
      receipt: reference,
      notes: { purpose: "membership", reference, submission_id: submissionId },
    });
    const store = await getStore();
    await store.createPayment({ orderId: order.id, submissionId, purpose: "membership", amount, currency });

    return {
      ok: true,
      mode: "checkout",
      keyId: publicKeyId(),
      orderId: order.id,
      amount,
      currency,
      description: `Membership fee (${reference})`,
      prefill: { name: d.name, email: d.email, contact: d.phone ? `+91${d.phone}` : "" },
    };
  } catch (e) {
    console.error("[payments] start failed:", e instanceof RazorpayError ? e.message : e);
    return { ok: false, error: TRY_LATER };
  }
}

export type ConfirmPaymentResult = { ok: true } | { ok: false; error: string };

/** Step 2: Checkout succeeded in the browser. Check Razorpay's signature, then record the payment. */
export async function confirmMembershipPayment(input: {
  orderId: string;
  paymentId: string;
  signature: string;
}): Promise<ConfirmPaymentResult> {
  const PENDING =
    "We received your payment but couldn't confirm it yet. Please don't pay again: it will show here shortly, or call us.";
  const orderId = String(input?.orderId ?? "");
  const paymentId = String(input?.paymentId ?? "");
  const signature = String(input?.signature ?? "");

  const d = await getDashboard();
  const store = await getStore();
  const rec = orderId ? await store.getPayment(orderId) : null;
  // The order must belong to this member's own membership application.
  if (!rec || rec.submissionId !== d.application?.membership.submissionId) {
    return { ok: false, error: "We couldn't match this payment to your account. Please call us." };
  }
  if (!verifyCheckoutSignature(orderId, paymentId, signature)) {
    console.error(`[payments] bad Checkout signature for ${orderId}`);
    return { ok: false, error: PENDING };
  }

  try {
    const result = await recordPayment(orderId, await fetchPayment(paymentId));
    return result === "paid" || result === "already-paid" ? { ok: true } : { ok: false, error: PENDING };
  } catch (e) {
    console.error("[payments] confirm failed:", e instanceof RazorpayError ? e.message : e);
    return { ok: false, error: PENDING };
  }
}
