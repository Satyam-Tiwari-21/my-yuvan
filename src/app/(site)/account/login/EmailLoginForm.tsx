"use client";

import { Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { useActionState, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, FormError, Input } from "@/components/ui/Form";
import { requestEmailCode, verifyEmailCode, type EmailLoginState } from "../actions";

/** Two steps: email address → 6-digit code sent to that address. */
export function EmailLoginForm() {
  const [sendState, send, sending] = useActionState<EmailLoginState, FormData>(requestEmailCode, { step: "email" });
  // Set when the person goes back to step 1 (by choice, or because a code expired).
  const [back, setBack] = useState<{ sentAt?: number; error?: string } | null>(null);

  const onCodeStep = sendState.step === "code" && back?.sentAt !== sendState.sentAt;
  const goBack = useCallback((error?: string) => setBack({ sentAt: sendState.sentAt, error }), [sendState.sentAt]);

  if (onCodeStep) {
    return <CodeStep key={sendState.sentAt} email={sendState.email!} devCode={sendState.devCode} onBack={goBack} />;
  }

  return (
    <form action={send} className="space-y-5">
      <Field id="email" label="Email address" hint="The email you gave when you applied">
        <Input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="name@example.com"
          required
          defaultValue={sendState.email}
          key={sendState.email}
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
          "Email me a code"
        )}
      </Button>
      <p className="text-center text-xs text-ink-soft">
        Not a member yet?{" "}
        <Link href="/join" className="font-semibold text-saffron-deep underline">
          Apply here
        </Link>
      </p>
    </form>
  );
}

function CodeStep({ email, devCode, onBack }: { email: string; devCode?: string; onBack: (error?: string) => void }) {
  const [state, verify, verifying] = useActionState<EmailLoginState, FormData>(verifyEmailCode, { step: "code", email });

  useEffect(() => {
    // Full page load after login, so nothing cached from another session can show.
    if (state.ok) window.location.replace("/account");
    // Expired code or too many tries: go back to step 1 with the message.
    else if (state.step === "email") onBack(state.error);
  }, [state, onBack]);

  return (
    <form action={verify} className="space-y-5">
      <input type="hidden" name="email" value={email} />
      <p className="flex items-start gap-2 text-sm text-ink-soft">
        <Mail className="mt-0.5 size-4 shrink-0 text-navy-soft" aria-hidden />
        <span>
          If <strong className="break-all text-navy">{email}</strong> is the email on your application, we have sent it a
          6-digit code. It expires in 10 minutes. Check your spam folder if it doesn&apos;t arrive.
        </span>
      </p>
      {devCode && (
        <p className="rounded-2xl border border-dashed border-saffron bg-saffron/15 px-4 py-3 text-sm text-ink">
          <strong>Development only:</strong> email isn&apos;t set up here, so your code is{" "}
          <span className="font-mono text-base font-semibold tracking-widest text-navy">{devCode}</span>. This box never
          appears on the live site.
        </p>
      )}
      <Field id="email-code" label="6-digit code">
        <Input
          id="email-code"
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
        className="w-full text-center text-sm text-ink-soft underline hover:text-saffron-deep"
      >
        Use a different email or resend the code
      </button>
    </form>
  );
}
