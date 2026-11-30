"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { ConsentCheckbox, Field, FormError, FormSuccess, Input, Select, Textarea } from "@/components/ui/Form";
import { site } from "@/data/site";
import { submitSupportRequest } from "@/lib/api";
import { useSubmission } from "@/lib/useSubmission";
import {
  contactTimes,
  requestForOptions,
  supportRequestSchema,
  supportTypes,
  type SupportRequest,
  type SupportRequestInput,
} from "./schema";

/** Confidential, deliberately minimal request form. Details are collected on a private call. */
export function SupportRequestForm() {
  const { reference, error, successRef, run } = useSubmission(submitSupportRequest);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SupportRequestInput, unknown, SupportRequest>({
    resolver: zodResolver(supportRequestSchema),
    defaultValues: { name: "", phone: "", city: "", description: "", contactTime: "Any time", consent: false as unknown as true },
  });
  const descLength = useWatch({ control, name: "description" })?.length ?? 0;

  if (reference) {
    return (
      <FormSuccess title="Request received" headingRef={successRef}>
        <p>
          Thank you for reaching out. A member of our welfare committee will call you at your preferred time. Your
          request is confidential.
        </p>
        <p className="mt-3 text-sm">
          Reference <strong className="text-teal-deep">{reference}</strong>. Urgent? Call{" "}
          <a className="font-semibold text-coral-strong underline" href={`tel:${site.contact.phoneHref}`}>
            {site.contact.phone}
          </a>
          .
        </p>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={handleSubmit(run)} noValidate className="space-y-5" aria-label="Request support">
      <p className="flex items-start gap-2.5 rounded-2xl bg-teal/5 px-4 py-3 text-sm text-teal-deep">
        <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
        Confidential. Only our welfare committee sees this. Please do not include medical reports or bank details;
        we will discuss everything privately on a call.
      </p>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="sr-name" label="Your name" error={errors.name?.message}>
          <Input id="sr-name" autoComplete="name" invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field id="sr-phone" label="Mobile number" error={errors.phone?.message} hint="10-digit Indian mobile">
          <Input
            id="sr-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="98765 43210"
            invalid={!!errors.phone}
            {...register("phone")}
          />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="sr-city" label="City" error={errors.city?.message}>
          <Input id="sr-city" autoComplete="address-level2" invalid={!!errors.city} {...register("city")} />
        </Field>
        <Field id="sr-for" label="Support is for" error={errors.requestFor?.message}>
          <Select
            id="sr-for"
            placeholder="Select one"
            defaultValue=""
            options={requestForOptions}
            invalid={!!errors.requestFor}
            {...register("requestFor")}
          />
        </Field>
      </div>
      <Field id="sr-type" label="Type of support" error={errors.supportType?.message}>
        <Select
          id="sr-type"
          placeholder="Select one"
          defaultValue=""
          options={supportTypes}
          invalid={!!errors.supportType}
          {...register("supportType")}
        />
      </Field>
      <Field
        id="sr-desc"
        label="Briefly, how can we help?"
        error={errors.description?.message}
        hint={`A few lines is enough. ${descLength}/600`}
      >
        <Textarea id="sr-desc" rows={4} maxLength={600} invalid={!!errors.description} {...register("description")} />
      </Field>
      <Field id="sr-time" label="Best time to call" error={errors.contactTime?.message}>
        <Select id="sr-time" options={contactTimes} {...register("contactTime")} />
      </Field>
      <ConsentCheckbox
        id="sr-consent"
        error={errors.consent?.message}
        label="I agree to be contacted by the My Yuvan welfare committee about this request."
        {...register("consent")}
      />
      <FormError message={error} />
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          "Send request"
        )}
      </Button>
    </form>
  );
}

