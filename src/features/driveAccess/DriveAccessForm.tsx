"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, FormError, FormSuccess, Input, Select } from "@/components/ui/Form";
import { site } from "@/data/site";
import { occupationTypes } from "@/features/membership/schema";
import { submitDriveAccessRequest } from "@/lib/api";
import { useSubmission } from "@/lib/useSubmission";
import { driveAccessSchema, type DriveAccessInput, type DriveAccessRequest } from "./schema";

/** Short version of the membership application: request the Google Drive link. */
export function DriveAccessForm() {
  const { reference, error, successRef, run } = useSubmission(submitDriveAccessRequest);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<DriveAccessInput, unknown, DriveAccessRequest>({
    resolver: zodResolver(driveAccessSchema),
    mode: "onTouched",
    defaultValues: { fullName: "", phone: "", email: "", city: "", consent: false as unknown as true },
  });

  if (reference) {
    return (
      <FormSuccess title="Request received" headingRef={successRef}>
        <p className="text-lg text-navy">Thank you! Our team will verify your details shortly.</p>
        <p className="mt-2 text-sm">
          Once you are verified, we will email the Google Drive link to{" "}
          <strong className="text-navy">{getValues("email")}</strong>. Please check your spam folder too.
        </p>
        <p className="mt-3 text-sm">
          Your reference is <strong className="text-navy">{reference}</strong>. Questions? Call{" "}
          <a className="font-semibold text-saffron-deep underline" href={`tel:${site.contact.phoneHref}`}>
            {site.contact.phone}
          </a>
          .
        </p>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={handleSubmit(run)} noValidate className="space-y-5" aria-label="Google Drive access request">
      <Field id="gd-fullName" label="Full name" error={errors.fullName?.message}>
        <Input id="gd-fullName" autoComplete="name" invalid={!!errors.fullName} {...register("fullName")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="gd-email"
          label="Email"
          error={errors.email?.message}
          hint="The Drive link is sent here. A Gmail address works best."
        >
          <Input id="gd-email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field id="gd-phone" label="Mobile number" error={errors.phone?.message} hint="10-digit Indian mobile">
          <Input
            id="gd-phone"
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
        <Field id="gd-city" label="City" error={errors.city?.message}>
          <Input
            id="gd-city"
            autoComplete="address-level2"
            placeholder="e.g. Indore"
            invalid={!!errors.city}
            {...register("city")}
          />
        </Field>
        <Field id="gd-occupation" label="What best describes you?" error={errors.occupation?.message}>
          <Select
            id="gd-occupation"
            placeholder="Select one"
            defaultValue=""
            options={occupationTypes}
            invalid={!!errors.occupation}
            {...register("occupation")}
          />
        </Field>
      </div>
      <div>
        <Checkbox
          id="gd-consent"
          label="I agree that My Yuvan may contact me to verify my details and email me the Drive link."
          invalid={!!errors.consent}
          aria-describedby={errors.consent ? "gd-consent-error" : undefined}
          {...register("consent")}
        />
        {errors.consent?.message && (
          <p id="gd-consent-error" role="alert" className="mt-1.5 text-sm text-saffron-deep">
            {errors.consent.message}
          </p>
        )}
      </div>
      <p className="text-xs text-ink-soft">
        Read how we use your details in our{" "}
        <Link href="/privacy" target="_blank" className="underline hover:text-saffron-deep">
          privacy policy
        </Link>
        .
      </p>
      <FormError message={error} />
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          <>
            Request access <Send className="size-4" aria-hidden />
          </>
        )}
      </Button>
    </form>
  );
}
