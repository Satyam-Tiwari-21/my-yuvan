"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Loader2, Lock } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConsentCheckbox, Field, FormError, FormSuccess, Input, Select, Textarea } from "@/components/ui/Form";
import { StepProgress } from "@/components/ui/StepProgress";
import { site } from "@/data/site";
import { submitBiodata } from "@/lib/api";
import {
  ageOptions,
  biodataSchema,
  biodataSteps,
  createdByOptions,
  dietOptions,
  genderOptions,
  heightOptions,
  incomeOptions,
  manglikOptions,
  maritalStatusOptions,
  type Biodata,
  type BiodataInput,
} from "./schema";

const LAST = biodataSteps.length - 1;

/** Multi-step biodata submission for assisted matchmaking (Phase A, no accounts). */
export function BiodataForm() {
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
  } = useForm<BiodataInput, unknown, Biodata>({
    resolver: zodResolver(biodataSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      dob: "",
      height: "",
      city: "",
      education: "",
      profession: "",
      income: "",
      fatherOccupation: "",
      motherOccupation: "",
      siblings: "",
      gotra: "",
      nativePlace: "",
      diet: "",
      manglik: "",
      partnerAgeMin: "",
      partnerAgeMax: "",
      partnerCities: "",
      about: "",
      contactName: "",
      phone: "",
      email: "",
      consentContact: false as unknown as true,
      consentAccuracy: false as unknown as true,
    },
  });

  const createdBy = useWatch({ control, name: "createdBy" });
  const aboutLength = useWatch({ control, name: "about" })?.length ?? 0;
  const bySelf = createdBy === "Self";

  useEffect(() => {
    if (!hasNavigated.current) return;
    headingRef.current?.focus({ preventScroll: true });
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  useEffect(() => {
    if (reference) successRef.current?.focus();
  }, [reference]);

  const goNext = async () => {
    const valid = await trigger([...biodataSteps[step].fields], { shouldFocus: true });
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
    const res = await submitBiodata(data);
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
      <FormSuccess title="Biodata received" headingRef={successRef}>
        <p className="text-lg text-teal-deep">Thank you. Our matchmaking team will call you to verify the details.</p>
        <p className="mt-3 text-sm">
          Your reference is <strong className="text-teal-deep">{reference}</strong>. Nothing you shared is published.
          Questions? Call{" "}
          <a className="font-semibold text-coral-strong underline" href={`tel:${site.contact.phoneHref}`}>
            {site.contact.phone}
          </a>
          .
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/events" variant="outline">
            Explore events
          </ButtonLink>
          <ButtonLink href="/join">Become a member</ButtonLink>
        </div>
      </FormSuccess>
    );
  }

  const current = biodataSteps[step];

  return (
    <div ref={topRef} className="scroll-mt-28">
      <StepProgress steps={biodataSteps} current={step} />

      <form onSubmit={onFormSubmit} noValidate className="mt-10" aria-labelledby="biodata-step-title">
        <h3
          id="biodata-step-title"
          ref={headingRef}
          tabIndex={-1}
          className="heading-display text-xl text-teal-deep focus:outline-none sm:text-2xl"
        >
          <span className="text-coral-strong">0{step + 1}.</span> {current.heading}
        </h3>

        <div className="mt-6 space-y-5">
          {step === 0 && (
            <>
              <Field id="createdBy" label="Who is filling in this form?" error={errors.createdBy?.message}>
                <Select
                  id="createdBy"
                  placeholder="Select one"
                  defaultValue=""
                  options={createdByOptions.map((o) => ({
                    value: o,
                    label: o === "Self" ? "I am the candidate" : `${o} of the candidate`,
                  }))}
                  invalid={!!errors.createdBy}
                  {...register("createdBy")}
                />
              </Field>
              <Field id="mb-fullName" label="Candidate's full name" error={errors.fullName?.message}>
                <Input id="mb-fullName" autoComplete="off" invalid={!!errors.fullName} {...register("fullName")} />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="gender" label="Gender" error={errors.gender?.message}>
                  <Select
                    id="gender"
                    placeholder="Select one"
                    defaultValue=""
                    options={genderOptions}
                    invalid={!!errors.gender}
                    {...register("gender")}
                  />
                </Field>
                <Field id="dob" label="Date of birth" error={errors.dob?.message}>
                  <Input id="dob" type="date" invalid={!!errors.dob} {...register("dob")} />
                </Field>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="height" label="Height" error={errors.height?.message}>
                  <Select
                    id="height"
                    placeholder="Select height"
                    options={heightOptions}
                    invalid={!!errors.height}
                    {...register("height")}
                  />
                </Field>
                <Field id="maritalStatus" label="Marital status" error={errors.maritalStatus?.message}>
                  <Select
                    id="maritalStatus"
                    placeholder="Select one"
                    defaultValue=""
                    options={maritalStatusOptions}
                    invalid={!!errors.maritalStatus}
                    {...register("maritalStatus")}
                  />
                </Field>
              </div>
              <Field id="mb-city" label="Current city" error={errors.city?.message}>
                <Input
                  id="mb-city"
                  autoComplete="address-level2"
                  placeholder="e.g. Indore"
                  invalid={!!errors.city}
                  {...register("city")}
                />
              </Field>
            </>
          )}

          {step === 1 && (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="education" label="Highest qualification" error={errors.education?.message}>
                  <Input id="education" placeholder="e.g. B.Com, CA, MBA" invalid={!!errors.education} {...register("education")} />
                </Field>
                <Field id="profession" label="Profession" error={errors.profession?.message}>
                  <Input
                    id="profession"
                    placeholder="e.g. Family business, Software engineer"
                    invalid={!!errors.profession}
                    {...register("profession")}
                  />
                </Field>
              </div>
              <Field id="income" label="Annual income" optional error={errors.income?.message}>
                <Select id="income" placeholder="Select a range" options={incomeOptions} {...register("income")} />
              </Field>

              <p className="border-t border-beige pt-5 text-xs font-semibold tracking-[0.18em] text-ink-soft uppercase">
                Family
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="fatherOccupation" label="Father's occupation" error={errors.fatherOccupation?.message}>
                  <Input id="fatherOccupation" invalid={!!errors.fatherOccupation} {...register("fatherOccupation")} />
                </Field>
                <Field id="motherOccupation" label="Mother's occupation" optional error={errors.motherOccupation?.message}>
                  <Input id="motherOccupation" {...register("motherOccupation")} />
                </Field>
              </div>
              <Field id="siblings" label="Siblings" optional error={errors.siblings?.message} hint="e.g. 1 elder brother (married), 1 younger sister">
                <Input id="siblings" {...register("siblings")} />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="gotra" label="Gotra" optional error={errors.gotra?.message} hint="Helps families who follow gotra customs">
                  <Input id="gotra" {...register("gotra")} />
                </Field>
                <Field id="nativePlace" label="Native place" optional error={errors.nativePlace?.message}>
                  <Input id="nativePlace" {...register("nativePlace")} />
                </Field>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="diet" label="Diet" optional error={errors.diet?.message}>
                  <Select id="diet" placeholder="Select one" options={dietOptions} {...register("diet")} />
                </Field>
                <Field id="manglik" label="Manglik" optional error={errors.manglik?.message}>
                  <Select id="manglik" placeholder="Select one" options={manglikOptions} {...register("manglik")} />
                </Field>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <fieldset>
                <legend className="mb-1.5 text-sm font-semibold text-teal-deep">Preferred partner age</legend>
                <div className="grid grid-cols-2 gap-5">
                  <Field id="partnerAgeMin" label={<span className="font-normal text-ink-soft">From</span>} error={errors.partnerAgeMin?.message}>
                    <Select
                      id="partnerAgeMin"
                      placeholder="Min"
                      options={ageOptions}
                      invalid={!!errors.partnerAgeMin}
                      {...register("partnerAgeMin")}
                    />
                  </Field>
                  <Field id="partnerAgeMax" label={<span className="font-normal text-ink-soft">To</span>} error={errors.partnerAgeMax?.message}>
                    <Select
                      id="partnerAgeMax"
                      placeholder="Max"
                      options={ageOptions}
                      invalid={!!errors.partnerAgeMax}
                      {...register("partnerAgeMax")}
                    />
                  </Field>
                </div>
              </fieldset>
              <Field id="partnerCities" label="Preferred cities" optional error={errors.partnerCities?.message} hint="e.g. Indore, Mumbai or open to any">
                <Input id="partnerCities" {...register("partnerCities")} />
              </Field>
              <Field
                id="about"
                label="About the candidate and what the family is looking for"
                error={errors.about?.message}
                hint={`Personality, interests, values and expectations. ${aboutLength}/800`}
              >
                <Textarea id="about" rows={5} maxLength={800} invalid={!!errors.about} {...register("about")} />
              </Field>
            </>
          )}

          {step === 3 && (
            <>
              {!bySelf && (
                <Field id="contactName" label="Your name" error={errors.contactName?.message} hint={`As the candidate's ${createdBy?.toLowerCase() ?? "family member"}`}>
                  <Input id="contactName" autoComplete="name" invalid={!!errors.contactName} {...register("contactName")} />
                </Field>
              )}
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="mb-phone" label="Mobile number for the verification call" error={errors.phone?.message} hint="10-digit Indian mobile">
                  <Input
                    id="mb-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="98765 43210"
                    invalid={!!errors.phone}
                    {...register("phone")}
                  />
                </Field>
                <Field id="mb-email" label="Email" error={errors.email?.message}>
                  <Input id="mb-email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
                </Field>
              </div>
              <div className="space-y-3">
                <ConsentCheckbox
                  id="consentContact"
                  error={errors.consentContact?.message}
                  label="I agree to be contacted by the My Yuvan matchmaking team about this biodata."
                  {...register("consentContact")}
                />
                <ConsentCheckbox
                  id="consentAccuracy"
                  error={errors.consentAccuracy?.message}
                  label={
                    bySelf
                      ? "I confirm these details are accurate."
                      : "I confirm these details are accurate and the candidate knows about and agrees to this submission."
                  }
                  {...register("consentAccuracy")}
                />
              </div>
              <p className="flex items-start gap-2 rounded-2xl bg-cream px-4 py-3 text-xs leading-relaxed text-ink-soft">
                <Lock className="mt-0.5 size-3.5 shrink-0 text-teal" aria-hidden />
                Your details are seen only by our matchmaking team and are never published. Photos are requested
                privately after the verification call.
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
            <span className="text-center text-xs text-ink-soft sm:text-left">Takes about 5 minutes</span>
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
                "Submit biodata"
              )}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

