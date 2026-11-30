"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Checkbox, Field, Fieldset, FormError, FormSuccess, Input, Select, Textarea } from "@/components/ui/Form";
import { site } from "@/data/site";
import { memberLoginEnabled } from "@/lib/features";
import { verticals } from "@/data/verticals";
import { submitMembershipApplication } from "@/lib/api";
import {
  ageGroups,
  membershipSchema,
  membershipSteps,
  occupationTypes,
  referralSources,
  type MembershipApplication,
  type MembershipInput,
} from "./schema";
import { StepProgress } from "@/components/ui/StepProgress";

const LAST = membershipSteps.length - 1;

export function MembershipForm() {
  const [step, setStep] = useState(0);
  const [reference, setReference] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const hasNavigated = useRef(false);

  const {
    register,
    handleSubmit,
    trigger,
    control,
    formState: { errors, isSubmitting },
  } = useForm<MembershipInput, unknown, MembershipApplication>({
    resolver: zodResolver(membershipSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      city: "",
      organisation: "",
      industry: "",
      bio: "",
      interests: [],
      consent: false as unknown as true,
    },
  });

  const bioLength = useWatch({ control, name: "bio" })?.length ?? 0;

  // Move focus to the new step's heading so screen-reader and keyboard users keep their place.
  useEffect(() => {
    if (!hasNavigated.current) return;
    headingRef.current?.focus({ preventScroll: true });
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  useEffect(() => {
    if (reference) successRef.current?.focus();
  }, [reference]);

  const goNext = async () => {
    const valid = await trigger([...membershipSteps[step].fields], { shouldFocus: true });
    if (!valid) return;
    hasNavigated.current = true;
    setStep((s) => Math.min(s + 1, LAST));
  };

  const goBack = () => {
    hasNavigated.current = true;
    setStep((s) => Math.max(s - 1, 0));
  };

  const submit = handleSubmit(async (data) => {
    setServerError(null);
    const res = await submitMembershipApplication(data);
    if (res.ok) setReference(res.reference);
    else setServerError(res.error);
  });

  const onFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    if (step < LAST) {
      e.preventDefault();
      void goNext();
    } else {
      void submit(e);
    }
  };

  if (reference) {
    return (
      <FormSuccess title="Thank you!" headingRef={successRef}>
        <p className="text-lg text-teal-deep">Thank you — our team will contact you within 48 hours.</p>
        {memberLoginEnabled && (
          <p className="mt-2 text-sm">
            You can check your application status any time: log in with this mobile number under <strong>Member login</strong>.
          </p>
        )}
        <p className="mt-3 text-sm">
          Your application reference is <strong className="text-teal-deep">{reference}</strong>. If you have
          questions in the meantime, call{" "}
          <a className="font-semibold text-coral-strong underline" href={`tel:${site.contact.phoneHref}`}>
            {site.contact.phone}
          </a>
          .
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/events" variant="outline">
            Explore events
          </ButtonLink>
          {memberLoginEnabled ? (
            <ButtonLink href="/account/login">Track your application</ButtonLink>
          ) : (
            <ButtonLink href="/">Back to home</ButtonLink>
          )}
        </div>
      </FormSuccess>
    );
  }

  const current = membershipSteps[step];

  return (
    <div ref={topRef} className="scroll-mt-28">
      <StepProgress steps={membershipSteps} current={step} />

      <form onSubmit={onFormSubmit} noValidate className="mt-10" aria-labelledby="join-step-title">
        <h3
          id="join-step-title"
          ref={headingRef}
          tabIndex={-1}
          className="heading-display text-xl text-teal-deep focus:outline-none sm:text-2xl"
        >
          <span className="text-coral-strong">0{step + 1}.</span> {current.heading}
        </h3>

        <div className="mt-6 space-y-5">
          {step === 0 && (
            <>
              <Field id="fullName" label="Full name" error={errors.fullName?.message}>
                <Input id="fullName" autoComplete="name" invalid={!!errors.fullName} {...register("fullName")} />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="phone" label="Mobile number" error={errors.phone?.message} hint="10-digit Indian mobile">
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="98765 43210"
                    invalid={!!errors.phone}
                    {...register("phone")}
                  />
                </Field>
                <Field id="email" label="Email" error={errors.email?.message}>
                  <Input id="email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
                </Field>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="city" label="City" error={errors.city?.message}>
                  <Input
                    id="city"
                    autoComplete="address-level2"
                    placeholder="e.g. Indore"
                    invalid={!!errors.city}
                    {...register("city")}
                  />
                </Field>
                <Field id="ageGroup" label="Age group" error={errors.ageGroup?.message}>
                  <Select
                    id="ageGroup"
                    placeholder="Select age group"
                    defaultValue=""
                    options={ageGroups}
                    invalid={!!errors.ageGroup}
                    {...register("ageGroup")}
                  />
                </Field>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <Field id="occupation" label="What best describes you?" error={errors.occupation?.message}>
                <Select
                  id="occupation"
                  placeholder="Select one"
                  defaultValue=""
                  options={occupationTypes}
                  invalid={!!errors.occupation}
                  {...register("occupation")}
                />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="organisation" label="Business or company name" optional error={errors.organisation?.message}>
                  <Input id="organisation" autoComplete="organization" {...register("organisation")} />
                </Field>
                <Field id="industry" label="Industry or field" error={errors.industry?.message}>
                  <Input
                    id="industry"
                    placeholder="e.g. Textiles, Chartered Accountancy"
                    invalid={!!errors.industry}
                    {...register("industry")}
                  />
                </Field>
              </div>
              <Field
                id="bio"
                label="A short bio"
                error={errors.bio?.message}
                hint={`What you do and what you hope to find in the network. ${bioLength}/500`}
              >
                <Textarea id="bio" maxLength={500} invalid={!!errors.bio} {...register("bio")} />
              </Field>
            </>
          )}

          {step === 2 && (
            <>
              <Fieldset
                legend="Which areas interest you? Choose all that apply."
                error={errors.interests?.message}
                errorId="interests-error"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  {verticals.map((v) => (
                    <Checkbox
                      key={v.slug}
                      id={`interest-${v.slug}`}
                      value={v.slug}
                      label={v.title}
                      invalid={!!errors.interests}
                      {...register("interests")}
                    />
                  ))}
                </div>
              </Fieldset>
              <Field id="referral" label="How did you hear about us?" error={errors.referral?.message}>
                <Select
                  id="referral"
                  placeholder="Select one"
                  defaultValue=""
                  options={referralSources}
                  invalid={!!errors.referral}
                  {...register("referral")}
                />
              </Field>
              <div>
                <Checkbox
                  id="consent"
                  label="I agree to be contacted by My Yuvan about my application."
                  invalid={!!errors.consent}
                  aria-describedby={errors.consent ? "consent-error" : undefined}
                  {...register("consent")}
                />
                {errors.consent?.message && (
                  <p id="consent-error" role="alert" className="mt-1.5 text-sm text-coral-strong">
                    {errors.consent.message}
                  </p>
                )}
              </div>
              <p className="text-xs text-ink-soft">
                No payment is taken now. Fees are confirmed on your review call. Read how we use your details in our{" "}
                <Link href="/privacy" target="_blank" className="underline hover:text-coral-strong">
                  privacy policy
                </Link>
                .
              </p>
            </>
          )}
        </div>

        <FormError message={serverError} />

        <div className="mt-10 flex flex-col-reverse gap-3 border-t border-beige pt-6 sm:flex-row sm:items-center sm:justify-between">
          {step > 0 ? (
            <Button variant="outline" onClick={goBack}>
              <ArrowLeft className="size-4" aria-hidden /> Back
            </Button>
          ) : (
            <span className="text-center text-xs text-ink-soft sm:text-left">Takes about 3 minutes</span>
          )}
          {step < LAST ? (
            <Button type="submit">
              Continue <ArrowRight className="size-4" aria-hidden />
            </Button>
          ) : (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden /> Submitting…
                </>
              ) : (
                "Submit application"
              )}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
