"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Field, FormError, FormSuccess, Input, Select } from "@/components/ui/Form";
import { submitEventInterest } from "@/lib/api";
import { eventInterestSchema, guestOptions, type EventInterest, type EventInterestInput } from "./schema";

/** "I'm interested" registration form on each event page. */
export function InterestForm({ eventSlug, eventName }: { eventSlug: string; eventName: string }) {
  const [done, setDone] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EventInterestInput, unknown, EventInterest>({
    resolver: zodResolver(eventInterestSchema),
    defaultValues: { eventSlug, name: "", phone: "", email: "", city: "", guests: "1" },
  });

  useEffect(() => {
    if (done) successRef.current?.focus();
  }, [done]);

  const onSubmit = handleSubmit(async (data) => {
    setServerError(null);
    const res = await submitEventInterest(data);
    if (res.ok) setDone(res.reference);
    else setServerError(res.error);
  });

  if (done) {
    return (
      <FormSuccess title="Thank you!" headingRef={successRef}>
        <p>
          We have noted your interest in <strong className="text-teal-deep">{eventName}</strong>. Our team will share
          the date, venue and details with you as soon as they are announced.
        </p>
        <p className="mt-2 text-sm">
          Reference <strong className="text-teal-deep">{done}</strong>
        </p>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5" aria-label={`Register interest in ${eventName}`}>
      <Field id="ev-name" label="Full name" error={errors.name?.message}>
        <Input id="ev-name" autoComplete="name" invalid={!!errors.name} {...register("name")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Field id="ev-phone" label="Mobile number" error={errors.phone?.message} hint="10-digit Indian mobile">
          <Input
            id="ev-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="98765 43210"
            invalid={!!errors.phone}
            {...register("phone")}
          />
        </Field>
        <Field id="ev-email" label="Email" error={errors.email?.message}>
          <Input id="ev-email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Field id="ev-city" label="City" error={errors.city?.message}>
          <Input id="ev-city" autoComplete="address-level2" placeholder="Indore" invalid={!!errors.city} {...register("city")} />
        </Field>
        <Field id="ev-guests" label="Number of guests" error={errors.guests?.message} hint="Including you">
          <Select id="ev-guests" options={guestOptions} invalid={!!errors.guests} {...register("guests")} />
        </Field>
      </div>
      <FormError message={serverError} />
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          "I'm interested"
        )}
      </Button>
      <p className="text-center text-xs text-ink-soft">No payment needed. We will only contact you about this event.</p>
    </form>
  );
}
