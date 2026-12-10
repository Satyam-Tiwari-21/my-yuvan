"use client";

import { CreditCard, Loader2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useMembershipCheckout } from "@/features/membership/useMembershipCheckout";

/**
 * "Pay membership fee" on the member card: opens the Razorpay Payment Page, or Razorpay Checkout
 * on our site when no Payment Page is set up (UPI, cards, net banking, wallets either way).
 */
export function PayFeeButton({ amountLabel, viaPaymentPage }: { amountLabel: string; viaPaymentPage: boolean }) {
  const { phase, error, pay, busy } = useMembershipCheckout();
  return (
    <div className="mt-4 rounded-2xl border border-saffron/40 bg-saffron/10 p-5">
      <p className="font-semibold text-navy">Complete your membership</p>
      <p className="mt-1 text-sm text-ink-soft">
        Pay your joining and first-year fee of <strong className="text-navy">{amountLabel}</strong> online by UPI, card,
        net banking or wallet.
      </p>
      {viaPaymentPage && (
        <p className="mt-2 text-sm text-ink-soft">
          You will go to our secure Razorpay payment page. Enter the <strong className="text-navy">same name, email and
          mobile number</strong> you applied with, so we can match the payment to your membership.
        </p>
      )}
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
