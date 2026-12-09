import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Razorpay (online payments), switched on when these are set (see .env.example):
 *   RAZORPAY_KEY_ID          rzp_test_… while testing, rzp_live_… once the account is activated
 *   RAZORPAY_KEY_SECRET      SECRET: server only, never NEXT_PUBLIC_
 *   RAZORPAY_WEBHOOK_SECRET  the secret you type when adding the webhook in the Razorpay dashboard
 *
 * Talks to Razorpay's REST API with fetch, so no SDK is needed.
 * Docs: https://razorpay.com/docs/api/orders/ and https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/
 */

const API = "https://api.razorpay.com/v1";

const keyId = () => process.env.RAZORPAY_KEY_ID ?? "";
const keySecret = () => process.env.RAZORPAY_KEY_SECRET ?? "";

/** True when both API keys are set. Without them the site keeps the "our team will share how to pay" message. */
export function paymentsEnabled(): boolean {
  return Boolean(keyId() && keySecret());
}

/** The public key id the browser's Checkout needs (safe to share; the secret never leaves the server). */
export function publicKeyId(): string {
  return keyId();
}

export class RazorpayError extends Error {
  constructor(
    message: string,
    /** Razorpay's HTTP status, or 0 when no request was made. */
    readonly status = 0,
  ) {
    super(message);
  }
}

async function call<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  if (!paymentsEnabled()) throw new RazorpayError("Razorpay is not configured.");
  const res = await fetch(`${API}${path}`, {
    method: init?.method ?? "GET",
    headers: {
      Authorization: `Basic ${Buffer.from(`${keyId()}:${keySecret()}`).toString("base64")}`,
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
    },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => null)) as (T & { error?: { description?: string } }) | null;
  if (!res.ok || !data) {
    throw new RazorpayError(`Razorpay ${path} responded ${res.status}: ${data?.error?.description ?? "no details"}`, res.status);
  }
  return data;
}

export type RazorpayOrder = {
  id: string;
  amount: number;
  amount_paid: number;
  currency: string;
  receipt: string | null;
  status: "created" | "attempted" | "paid";
  notes: Record<string, string>;
};

export type RazorpayPayment = {
  id: string;
  order_id: string | null;
  amount: number;
  currency: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
  method: string | null;
  captured: boolean;
};

/** Create an order. `amount` is in paise (whole number, at least 100: Razorpay's minimum of ₹1). */
export async function createOrder(input: { amount: number; currency: string; receipt: string; notes: Record<string, string> }) {
  if (!Number.isInteger(input.amount) || input.amount < 100) {
    throw new RazorpayError(`Order amount must be a whole number of paise, at least 100 (got ${input.amount}).`);
  }
  return call<RazorpayOrder>("/orders", { method: "POST", body: input });
}

export function fetchOrder(orderId: string) {
  return call<RazorpayOrder>(`/orders/${encodeURIComponent(orderId)}`);
}

export async function fetchOrderPayments(orderId: string) {
  const res = await call<{ items: RazorpayPayment[] }>(`/orders/${encodeURIComponent(orderId)}/payments`);
  return res.items;
}

export function fetchPayment(paymentId: string) {
  return call<RazorpayPayment>(`/payments/${encodeURIComponent(paymentId)}`);
}

/** Capture an authorised payment (only needed if automatic capture is off in the Razorpay dashboard). */
export function capturePayment(paymentId: string, amount: number, currency: string) {
  return call<RazorpayPayment>(`/payments/${encodeURIComponent(paymentId)}/capture`, {
    method: "POST",
    body: { amount, currency },
  });
}

function safeEqualHex(expected: string, given: string): boolean {
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** The signature Checkout hands the browser after a successful payment. */
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string): boolean {
  if (!keySecret()) return false;
  const expected = createHmac("sha256", keySecret()).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqualHex(expected, signature);
}

/** The X-Razorpay-Signature header on webhooks, computed over the raw request body. */
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
  if (!secret) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}
