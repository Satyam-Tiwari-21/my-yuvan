"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Field, FormError, FormSuccess, Input, Select, Textarea } from "@/components/ui/Form";
import { submitEnquiry } from "@/lib/api";
import { enquirySchema, enquiryTypes, type Enquiry, type EnquiryInput } from "./schema";

export function EnquiryForm() {
  const [done, setDone] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryInput, unknown, Enquiry>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { name: "", phone: "", email: "", message: "" },
  });

  useEffect(() => {
    if (done) successRef.current?.focus();
  }, [done]);

  const onSubmit = handleSubmit(async (data) => {
    setServerError(null);
    const res = await submitEnquiry(data);
    if (res.ok) {
      reset();
      setDone(res.reference);
    } else setServerError(res.error);
  });

  if (done) {
    return (
      <FormSuccess title="Message received" headingRef={successRef}>
        <p>Thank you for reaching out. Our team will get back to you within two working days.</p>
        <p className="mt-2 text-sm">
          Reference <strong className="text-teal-deep">{done}</strong>
        </p>
        <Button variant="outline" size="sm" className="mt-6" onClick={() => setDone(null)}>
          Send another enquiry
        </Button>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5" aria-label="Enquiry form">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="enq-name" label="Full name" error={errors.name?.message}>
          <Input id="enq-name" autoComplete="name" invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field id="enq-type" label="Enquiry type" error={errors.type?.message}>
          <Select
            id="enq-type"
            placeholder="Select one"
            defaultValue=""
            options={enquiryTypes}
            invalid={!!errors.type}
            {...register("type")}
          />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="enq-phone" label="Mobile number" error={errors.phone?.message} hint="10-digit Indian mobile">
          <Input
            id="enq-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="98765 43210"
            invalid={!!errors.phone}
            {...register("phone")}
          />
        </Field>
        <Field id="enq-email" label="Email" error={errors.email?.message}>
          <Input id="enq-email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
        </Field>
      </div>
      <Field id="enq-message" label="Message" error={errors.message?.message}>
        <Textarea id="enq-message" rows={5} maxLength={1000} invalid={!!errors.message} {...register("message")} />
      </Field>
      <FormError message={serverError} />
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          <>
            Send enquiry <Send className="size-4" aria-hidden />
          </>
        )}
      </Button>
    </form>
  );
}
