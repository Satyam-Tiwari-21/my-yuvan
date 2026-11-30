import { z } from "zod";
import { cityField, emailField, nameField, phoneField } from "@/lib/validation";

const optionalText = (max: number) => z.string().trim().max(max, `Please keep this under ${max} characters`).optional();
const consent = z.literal(true, "Please agree so our team can contact you");

/* ── Request support (confidential) ─────────────────────────────────────── */

export const supportTypes = ["Education", "Medical", "Emergency", "Senior & family care", "Other"] as const;
export const requestForOptions = ["Myself", "A family member", "Someone I know"] as const;
export const contactTimes = ["Any time", "Morning", "Afternoon", "Evening"] as const;

export const supportRequestSchema = z.object({
  name: nameField,
  phone: phoneField,
  city: cityField,
  requestFor: z.enum(requestForOptions, "Please choose one"),
  supportType: z.enum(supportTypes, "Please choose the type of support"),
  description: z
    .string()
    .trim()
    .min(10, "A short description please (at least 10 characters)")
    .max(600, "Please keep it under 600 characters; we will discuss details on the call"),
  contactTime: z.enum(contactTimes),
  consent,
});

export type SupportRequestInput = z.input<typeof supportRequestSchema>;
export type SupportRequest = z.output<typeof supportRequestSchema>;

/* ── Offer help ─────────────────────────────────────────────────────────── */

export const helpTypes = [
  "Volunteer my time",
  "Professional expertise",
  "Sponsor a cause",
  "Donate in kind",
  "Spread the word",
] as const;

export const helpOfferSchema = z
  .object({
    name: nameField,
    phone: phoneField,
    email: emailField,
    city: cityField,
    helpTypes: z.array(z.enum(helpTypes)).min(1, "Choose at least one way you would like to help"),
    expertise: optionalText(100),
    message: optionalText(600),
    consent,
  })
  .refine((d) => !d.helpTypes?.includes("Professional expertise") || (d.expertise?.trim().length ?? 0) >= 2, {
    path: ["expertise"],
    message: "Tell us your profession, e.g. Doctor, CA, Teacher",
    when: () => true,
  });

export type HelpOfferInput = z.input<typeof helpOfferSchema>;
export type HelpOffer = z.output<typeof helpOfferSchema>;

/* ── Start a chapter ────────────────────────────────────────────────────── */

export const familyEstimates = ["1–5", "6–15", "16–30", "More than 30", "Not sure yet"] as const;
export const leadOptions = [
  "Yes, I would like to lead",
  "Maybe, I would like to know more",
  "No, just registering interest",
] as const;

export const chapterInterestSchema = z.object({
  name: nameField,
  phone: phoneField,
  email: emailField,
  city: cityField,
  state: z.string().trim().min(2, "Please enter your state").max(60),
  occupation: z.string().trim().min(2, "Please tell us what you do").max(100),
  families: z.enum(familyEstimates, "Please choose an estimate"),
  lead: z.enum(leadOptions, "Please choose one"),
  why: optionalText(600),
  consent,
});

export type ChapterInterestInput = z.input<typeof chapterInterestSchema>;
export type ChapterInterest = z.output<typeof chapterInterestSchema>;
