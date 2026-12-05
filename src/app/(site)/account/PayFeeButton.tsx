"use client";

import { CreditCard, Loader2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { site } from "@/data/site";
import { confirmMembershipPayment, startMembershipPayment } from "./payActions";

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

type Phase = "idle" | "starting" | "open" | "confirming" | "done";

/** "Pay membership fee" on the member card: opens Razorpay Checkout (UPI, cards, net banking, wallets). */
export function PayFeeButton({ amountLabel }: { amountLabel: string }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [, startRefresh] = useTransition();

  const refresh = () => startRefresh(() => router.refresh());

  async function pay() {
    setError(null);
    setPhase("starting");
    try {
      const [start] = await Promise.all([startMembershipPayment(), loadCheckout()]);
      if (!start.ok) {
        if (start.alreadyPaid) {
          setPhase("done");
          refresh();
          return;
        }
        setError(start.error ?? "Something went wrong. Please try again.");
        setPhase("idle");
        return;
      }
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
            refresh();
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

  const busy = phase === "starting" || phase === "confirming";
  return (
    <div className="mt-4 rounded-2xl border border-saffron/40 bg-saffron/10 p-5">
      <p className="font-semibold text-navy">Complete your membership</p>
      <p className="mt-1 text-sm text-ink-soft">
        Pay your joining and first-year fee of <strong className="text-navy">{amountLabel}</strong> online by UPI, card,
        net banking or wallet.
      </p>
      {phase === "done" && !error ? (
        <p className="mt-4 text-sm font-semibold text-navy" role="status">
          Payment received. Thank you!
        </p>
      ) : (
        phase !== "done" && (
          <Button onClick={pay} disabled={busy || phase === "open"} className="mt-4" size="sm" variant="navy">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <CreditCard className="size-4" aria-hidden />}
            {phase === "confirming" ? "Confirming…" : phase === "starting" ? "Opening…" : `Pay ${amountLabel}`}
          </Button>
        )
      )}
      {error && (
        <p className="mt-3 text-sm font-medium text-saffron-deep" role="alert">
          {error}
        </p>
      )}
      <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-soft">
        <ShieldCheck className="size-3.5 shrink-0 text-navy-soft" aria-hidden />
        <span>
          Secure payment by Razorpay. We never see your card or bank details. See our{" "}
          <Link href="/refunds" className="font-semibold text-saffron-deep underline">
            refund policy
          </Link>
          .
        </span>
      </p>
    </div>
  );
}
