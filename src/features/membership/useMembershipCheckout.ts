"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { confirmMembershipPayment, startMembershipPayment } from "@/app/(site)/account/payActions";
import { site } from "@/data/site";

/* Razorpay Checkout (https://checkout.razorpay.com/v1/checkout.js), loaded only when someone pays. */
type CheckoutSuccess = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
type CheckoutFailure = { error?: { description?: string } };
type CheckoutInstance = { open(): void; on(event: "payment.failed", cb: (r: CheckoutFailure) => void): void };
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => CheckoutInstance;
  }
}

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";
let checkoutScript: Promise<void> | null = null;

function loadCheckout(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  checkoutScript ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = CHECKOUT_SRC;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      checkoutScript = null;
      s.remove();
      reject(new Error("Checkout failed to load"));
    };
    document.body.appendChild(s);
  });
  return checkoutScript;
}

/**
 * idle → starting → open → confirming → done, or `notVerified` when the visitor is not
 * logged in or our team has not approved their application yet.
 */
export type CheckoutPhase = "idle" | "starting" | "open" | "confirming" | "done" | "notVerified";

/**
 * Pays the logged-in member's membership fee: on the hosted Razorpay Payment Page when
 * RAZORPAY_PAYMENT_PAGE_URL is set, otherwise with Razorpay Checkout on our site.
 */
export function useMembershipCheckout() {
  const router = useRouter();
  const [phase, setPhase] = useState<CheckoutPhase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [, startRefresh] = useTransition();

  const refresh = () => startRefresh(() => router.refresh());

  // Coming back from the Payment Page with the browser's Back button restores this page as it
  // was left ("Please wait…"): make the button usable again.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setPhase((p) => (p === "starting" ? "idle" : p));
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  async function pay() {
    setError(null);
    setPhase("starting");
    try {
      const start = await startMembershipPayment();
      if (!start.ok) {
        if (start.notVerified) {
          setPhase("notVerified");
          return;
        }
        if (start.alreadyPaid) {
          setPhase("done");
          refresh();
          return;
        }
        setError(start.error ?? "Something went wrong. Please try again.");
        setPhase("idle");
        return;
      }
      if (start.mode === "page") {
        // Hosted Razorpay Payment Page. It sends the member back to /account/payment-success when paid.
        window.location.assign(start.url);
        return; // stays "starting" while the browser leaves the page
      }
      await loadCheckout();
      if (!window.Razorpay) throw new Error("Checkout unavailable");

      const rzp = new window.Razorpay({
        key: start.keyId,
        order_id: start.orderId,
        amount: start.amount,
        currency: start.currency,
        name: site.name,
        description: start.description,
        image: `${window.location.origin}/icon.png`,
        prefill: start.prefill,
        theme: { color: "#14213d" }, // --color-navy
        handler: async (r: CheckoutSuccess) => {
          setPhase("confirming");
          const res = await confirmMembershipPayment({
            orderId: r.razorpay_order_id,
            paymentId: r.razorpay_payment_id,
            signature: r.razorpay_signature,
          }).catch(() => ({ ok: false as const, error: "We couldn't confirm your payment yet. Please don't pay again; call us if it doesn't show soon." }));
          if (res.ok) {
            setPhase("done");
            // Verified and recorded: show the receipt page for this order.
            router.push(`/account/payment-success?order=${encodeURIComponent(r.razorpay_order_id)}`);
          } else {
            setError(res.error);
            setPhase("done"); // money may have been taken: don't offer to pay again
          }
        },
        modal: { ondismiss: () => setPhase((p) => (p === "open" ? "idle" : p)) },
      });
      rzp.on("payment.failed", (r) => {
        setError(`Payment didn't go through${r.error?.description ? `: ${r.error.description}` : ""}. You can try again.`);
      });
      setPhase("open");
      rzp.open();
    } catch {
      setError("We couldn't open the payment window. Check your internet connection and try again.");
      setPhase("idle");
    }
  }

  /** Back to idle after the "not verified" message is dismissed. */
  const reset = () => setPhase((p) => (p === "notVerified" ? "idle" : p));

  return { phase, error, pay, reset, busy: phase === "starting" || phase === "confirming" };
}
