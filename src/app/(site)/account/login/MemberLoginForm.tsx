"use client";

import { Loader2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useActionState, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, FormError, Input } from "@/components/ui/Form";
import { requestCode, verifyCode, type MemberLoginState } from "../actions";

const mask = (phone?: string) => (phone ? `+91 ******${phone.slice(-4)}` : "your number");

/** Two steps: mobile number → 6-digit code. */
export function MemberLoginForm() {
  const [sendState, send, sending] = useActionState<MemberLoginState, FormData>(requestCode, { step: "phone" });
  // Set when the person goes back to step 1 (by choice, or because a code expired).
  const [back, setBack] = useState<{ sentAt?: number; error?: string } | null>(null);

  const onCodeStep = sendState.step === "code" && back?.sentAt !== sendState.sentAt;
  const goBack = useCallback((error?: string) => setBack({ sentAt: sendState.sentAt, error }), [sendState.sentAt]);

  if (onCodeStep) {
    return (
      <CodeStep
        // A fresh form for every code sent, so an old error never sticks around.
        key={sendState.sentAt}
        phone={sendState.phone!}
        devCode={sendState.devCode}
        onBack={goBack}
      />
    );
  }

  return (
    <form action={send} className="space-y-5">
      <Field id="phone" label="Mobile number" hint="The 10-digit number you used when you applied">
        <Input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="98765 43210"
          required
          defaultValue={sendState.phone}
          key={sendState.phone}
        />
      </Field>
      {/* Show the "went back" reason only until the next code request answers. */}
      <FormError message={back && back.sentAt === sendState.sentAt ? (back.error ?? sendState.error) : sendState.error} />
      <Button type="submit" size="lg" className="w-full" disabled={sending}>
        {sending ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden /> Sending code…
          </>
        ) : (
          "Send me a code"
        )}
      </Button>
      <p className="text-center text-xs text-ink-soft">
        Not a member yet?{" "}
        <Link href="/join" className="font-semibold text-coral-strong underline">
          Apply here
        </Link>
      </p>
    </form>
  );
}

function CodeStep({
  phone,
  devCode,
  onBack,
}: {
  phone: string;
  devCode?: string;
  onBack: (error?: string) => void;
}) {
  const [state, verify, verifying] = useActionState<MemberLoginState, FormData>(verifyCode, { step: "code", phone });

  useEffect(() => {
    // Full page load after login, so nothing cached from another session can show.
    if (state.ok) window.location.replace("/account");
    // Expired code or too many tries: go back to step 1 with the message.
    else if (state.step === "phone") onBack(state.error);
  }, [state, onBack]);

  return (
    <form action={verify} className="space-y-5">
      <input type="hidden" name="phone" value={phone} />
      <p className="flex items-start gap-2 text-sm text-ink-soft">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden />
        <span>
          We sent a 6-digit code to <strong className="text-teal-deep">{mask(phone)}</strong>. It expires in 10 minutes.
        </span>
      </p>
      {devCode && (
        <p className="rounded-2xl border border-dashed border-saffron bg-saffron/15 px-4 py-3 text-sm text-ink">
          <strong>Development only:</strong> no SMS provider is connected, so your code is{" "}
          <span className="font-mono text-base font-semibold tracking-widest text-teal-deep">{devCode}</span>. This box never
          appears on the live site.
        </p>
      )}
      <Field id="code" label="6-digit code">
        <Input
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={6}
          required
          className="text-center font-mono text-xl tracking-[0.5em]"
        />
      </Field>
      <FormError message={state.step === "code" ? state.error : undefined} />
      <Button type="submit" size="lg" className="w-full" disabled={verifying || state.ok}>
        {verifying || state.ok ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden /> Checking…
          </>
        ) : (
          "Log in"
        )}
      </Button>
      <button
        type="button"
        onClick={() => onBack()}
        className="w-full text-center text-sm text-ink-soft underline hover:text-coral-strong"
      >
        Use a different number or resend the code
      </button>
    </form>
  );
}
