"use client";

import { CreditCard, Loader2, ShieldAlert, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useMembershipCheckout } from "./useMembershipCheckout";

/**
 * "Pay now" under the fees on /join. Approved members go straight to Razorpay Checkout;
 * visitors who are not logged in, or whose application our team has not approved yet,
 * get a popup asking them to wait for verification.
 */
export function JoinPayButton({ amountLabel }: { amountLabel: string }) {
  const { phase, error, pay, reset, busy } = useMembershipCheckout();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (phase === "notVerified" && d && !d.open) d.showModal();
  }, [phase]);

  const close = () => dialogRef.current?.close();

  return (
    <div className="mt-6">
      {phase === "done" && !error ? (
        <p className="rounded-xl bg-saffron/15 px-4 py-3 text-sm font-semibold text-saffron" role="status">
          Payment received. Thank you!{" "}
          <Link href="/account" className="underline">
            View your account
          </Link>
        </p>
      ) : (
        phase !== "done" && (
          <Button onClick={pay} disabled={busy || phase === "open"} variant="primary" size="md" className="w-full">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <CreditCard className="size-4" aria-hidden />}
            {phase === "confirming" ? "Confirming…" : phase === "starting" ? "Please wait…" : `Pay now · ${amountLabel}`}
          </Button>
        )
      )}
      {error && (
        <p className="mt-3 text-sm font-medium text-saffron" role="alert">
          {error}
        </p>
      )}

      <dialog
        ref={dialogRef}
        onClose={reset}
        onClick={(e) => {
          if (e.target === e.currentTarget) close(); // backdrop click
        }}
        aria-labelledby="not-verified-title"
        aria-describedby="not-verified-text"
        className="m-auto w-[min(28rem,calc(100vw-2rem))] max-w-none rounded-3xl bg-white p-0 text-ink shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      >
        <div className="relative p-7 sm:p-8">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute top-4 right-4 inline-flex size-10 items-center justify-center rounded-full text-ink-soft hover:bg-navy/5"
          >
            <X className="size-5" aria-hidden />
          </button>
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-saffron/20 text-saffron-deep">
            <ShieldAlert className="size-6" aria-hidden />
          </span>
          <h2 id="not-verified-title" className="heading-display mt-4 text-2xl text-navy">
            Not verified yet
          </h2>
          <p id="not-verified-text" className="mt-3 leading-relaxed text-ink-soft">
            You have not been verified yet. Please wait for verification from our team. Once your application is
            approved, you can log in and pay your membership fee here.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="#apply" onClick={close} size="sm" variant="navy" className="flex-1">
              Apply now
            </ButtonLink>
            <ButtonLink href="/account/login" size="sm" variant="outline" className="flex-1">
              Member login
            </ButtonLink>
          </div>
        </div>
      </dialog>
    </div>
  );
}
