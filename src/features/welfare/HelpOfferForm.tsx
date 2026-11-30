"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Checkbox, ConsentCheckbox, Field, Fieldset, FormError, FormSuccess, Input, Textarea } from "@/components/ui/Form";
import { submitHelpOffer } from "@/lib/api";
import { useSubmission } from "@/lib/useSubmission";
import { helpOfferSchema, helpTypes, type HelpOffer, type HelpOfferInput } from "./schema";

/** Volunteer / expertise / in-kind help. No money is collected online in Phase A. */
export function HelpOfferForm() {
  const { reference, error, successRef, run } = useSubmission(submitHelpOffer);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<HelpOfferInput, unknown, HelpOffer>({
    resolver: zodResolver(helpOfferSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      city: "",
      helpTypes: [],
      expertise: "",
      message: "",
      consent: false as unknown as true,
    },
  });
  const chosen = useWatch({ control, name: "helpTypes" }) ?? [];
  const offersExpertise = chosen.includes("Professional expertise");

  if (reference) {
    return (
      <FormSuccess title="Thank you for helping" headingRef={successRef}>
        <p>
          Our welfare team will be in touch to match your offer with a need in the community. Reference{" "}
          <strong className="text-teal-deep">{reference}</strong>.
        </p>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={handleSubmit(run)} noValidate className="space-y-5" aria-label="Offer help">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="ho-name" label="Your name" error={errors.name?.message}>
          <Input id="ho-name" autoComplete="name" invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field id="ho-phone" label="Mobile number" error={errors.phone?.message} hint="10-digit Indian mobile">
          <Input
            id="ho-phone"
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
        <Field id="ho-email" label="Email" error={errors.email?.message}>
          <Input id="ho-email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field id="ho-city" label="City" error={errors.city?.message}>
          <Input id="ho-city" autoComplete="address-level2" invalid={!!errors.city} {...register("city")} />
        </Field>
      </div>
      <Fieldset legend="How would you like to help? Choose all that apply." error={errors.helpTypes?.message} errorId="ho-types-error">
        <div className="grid gap-3 sm:grid-cols-2">
          {helpTypes.map((t) => (
            <Checkbox
              key={t}
              id={`ho-type-${t.replace(/\W+/g, "-").toLowerCase()}`}
              value={t}
              label={t}
              invalid={!!errors.helpTypes}
              {...register("helpTypes")}
            />
          ))}
        </div>
      </Fieldset>
      {offersExpertise && (
        <Field id="ho-expertise" label="Your profession or expertise" error={errors.expertise?.message}>
          <Input
            id="ho-expertise"
            placeholder="e.g. Doctor, Chartered Accountant, Teacher"
            invalid={!!errors.expertise}
            {...register("expertise")}
          />
        </Field>
      )}
      <Field id="ho-message" label="Anything else?" optional error={errors.message?.message}>
        <Textarea id="ho-message" rows={3} maxLength={600} {...register("message")} />
      </Field>
      <ConsentCheckbox
        id="ho-consent"
        error={errors.consent?.message}
        label="I agree to be contacted by My Yuvan about volunteering and welfare activities."
        {...register("consent")}
      />
      <FormError message={error} />
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          "Offer help"
        )}
      </Button>
      <p className="text-xs text-ink-soft">We do not collect money online. Our team will explain how you can support a cause.</p>
    </form>
  );
}
