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

/**
 * Keys are pasted into Vercel by hand, and a stray space, line break, pair of quotes or the
 * whole `NAME=value` line breaks Razorpay's login (401 "Authentication failed") while looking
 * fine in the dashboard. Strip all of that so only the key itself is sent.
 */
function cleanKey(name: string): string {
  let v = (process.env[name] ?? "").trim();
  if (v.startsWith(`${name}=`)) v = v.slice(name.length + 1).trim();
  if (v.length >= 2 && (v[0] === '"' || v[0] === "'") && v.at(-1) === v[0]) v = v.slice(1, -1).trim();
  return v;
}

const keyId = () => cleanKey("RAZORPAY_KEY_ID");
const keySecret = () => cleanKey("RAZORPAY_KEY_SECRET");

/**
 * Why Razorpay may be refusing the keys, without revealing them: which mode the key id is for
 * and both lengths (a key id is rzp_test_/rzp_live_ + 14 characters, a secret 24 characters).
 */
function describeKeys(): string {
  const id = keyId();
  const secret = keySecret();
  const mode = id.startsWith("rzp_live_") ? "live" : id.startsWith("rzp_test_") ? "test" : "unrecognised";
  const rawChanged = (n: string) => (process.env[n] ?? "") !== cleanKey(n);
  const notes = [
    `key id is a ${mode} key, ${id.length} characters (expected 23)`,
    `secret ${secret.length} characters (expected 24)`,
  ];
  if (rawChanged("RAZORPAY_KEY_ID") || rawChanged("RAZORPAY_KEY_SECRET")) {
    notes.push("spaces, quotes or a NAME= prefix were stripped from the Vercel values");
  }
  return notes.join("; ");
}

/** True when both API keys are set. Without them the site keeps the "our team will share how to pay" message. */
export function paymentsEnabled(): boolean {
  return Boolean(keyId() && keySecret());
}

/**
 * The hosted Razorpay Payment Page for the membership fee (RAZORPAY_PAYMENT_PAGE_URL), or ""
 * when it isn't set. When set, "Pay now" sends approved members there instead of opening
 * Checkout on our site. Server only, so the link is handed out only to approved members.
 * Only https links on Razorpay's own domains (rzp.io, razorpay.com) are used.
 */
export function paymentPageUrl(): string {
  const raw = cleanKey("RAZORPAY_PAYMENT_PAGE_URL");
  if (!raw) return "";
  try {
    const u = new URL(raw);
    const host = u.hostname.toLowerCase();
    if (u.protocol === "https:" && (host === "rzp.io" || host === "razorpay.com" || host.endsWith(".razorpay.com"))) {
      return u.toString();
    }
  } catch {
    // fall through
  }
  console.warn("[payments] RAZORPAY_PAYMENT_PAGE_URL is not an https rzp.io or razorpay.com link; ignoring it.");
  return "";
}

/** True when members can pay online, by the Payment Page or by Checkout on our site. */
export function onlinePaymentEnabled(): boolean {
  return Boolean(paymentPageUrl()) || paymentsEnabled();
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
    const why = res.status === 401 ? ` [${describeKeys()}; the key id and secret must come from the same Razorpay mode and the same key generation]` : "";
    throw new RazorpayError(`Razorpay ${path} responded ${res.status}: ${data?.error?.description ?? "no details"}${why}`, res.status);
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
  const secret = cleanKey("RAZORPAY_WEBHOOK_SECRET");
  if (!secret) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}
