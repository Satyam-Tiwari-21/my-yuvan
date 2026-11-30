"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { ConsentCheckbox, Field, FormError, FormSuccess, Input, Select, Textarea } from "@/components/ui/Form";
import { submitChapterInterest } from "@/lib/api";
import { useSubmission } from "@/lib/useSubmission";
import {
  chapterInterestSchema,
  familyEstimates,
  leadOptions,
  type ChapterInterest,
  type ChapterInterestInput,
} from "./schema";

/** "Start a chapter in your city" interest form. */
export function ChapterInterestForm() {
  const { reference, error, successRef, run } = useSubmission(submitChapterInterest);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ChapterInterestInput, unknown, ChapterInterest>({
    resolver: zodResolver(chapterInterestSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      city: "",
      state: "",
      occupation: "",
      why: "",
      consent: false as unknown as true,
    },
  });

  if (reference) {
    return (
      <FormSuccess title="Your city is on our map" headingRef={successRef}>
        <p>
          Thank you. Our core team will call you to talk about starting a chapter. Reference{" "}
          <strong className="text-teal-deep">{reference}</strong>.
        </p>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={handleSubmit(run)} noValidate className="space-y-5" aria-label="Start a chapter">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="ch-name" label="Your name" error={errors.name?.message}>
          <Input id="ch-name" autoComplete="name" invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field id="ch-phone" label="Mobile number" error={errors.phone?.message} hint="10-digit Indian mobile">
          <Input
            id="ch-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="98765 43210"
            invalid={!!errors.phone}
            {...register("phone")}
          />
        </Field>
      </div>
      <Field id="ch-email" label="Email" error={errors.email?.message}>
        <Input id="ch-email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="ch-city" label="Your city" error={errors.city?.message}>
          <Input id="ch-city" autoComplete="address-level2" invalid={!!errors.city} {...register("city")} />
        </Field>
        <Field id="ch-state" label="State" error={errors.state?.message}>
          <Input id="ch-state" autoComplete="address-level1" invalid={!!errors.state} {...register("state")} />
        </Field>
      </div>
      <Field id="ch-occupation" label="What do you do?" error={errors.occupation?.message}>
        <Input id="ch-occupation" placeholder="e.g. Textile business, Doctor" invalid={!!errors.occupation} {...register("occupation")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="ch-families" label="Families likely to join" error={errors.families?.message}>
          <Select
            id="ch-families"
            placeholder="Your best estimate"
            defaultValue=""
            options={familyEstimates}
            invalid={!!errors.families}
            {...register("families")}
          />
        </Field>
        <Field id="ch-lead" label="Would you lead the chapter?" error={errors.lead?.message}>
          <Select
            id="ch-lead"
            placeholder="Select one"
            defaultValue=""
            options={leadOptions}
            invalid={!!errors.lead}
            {...register("lead")}
          />
        </Field>
      </div>
      <Field id="ch-why" label="Why your city?" optional error={errors.why?.message}>
        <Textarea id="ch-why" rows={3} maxLength={600} {...register("why")} />
      </Field>
      <ConsentCheckbox
        id="ch-consent"
        error={errors.consent?.message}
        label="I agree to be contacted by My Yuvan about starting a chapter."
        {...register("consent")}
      />
      <FormError message={error} />
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          "Register my city"
        )}
      </Button>
    </form>
  );
}
