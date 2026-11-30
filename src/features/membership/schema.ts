import { z } from "zod";
import { verticals } from "@/data/verticals";
import { cityField, emailField, nameField, phoneField } from "@/lib/validation";

export const ageGroups = ["18–24", "25–34", "35–44", "45–54", "55+"] as const;
export const occupationTypes = ["Entrepreneur", "Professional", "Student", "Homemaker", "Other"] as const;
export const referralSources = [
  "Friend or family",
  "WhatsApp",
  "Instagram",
  "At an event",
  "Existing member",
  "Other",
] as const;

const verticalSlugs = verticals.map((v) => v.slug) as [string, ...string[]];

export const membershipSchema = z
  .object({
    // Step 1: Personal
    fullName: nameField,
    phone: phoneField,
    email: emailField,
    city: cityField,
    ageGroup: z.enum(ageGroups, "Please choose your age group"),
    // Step 2: Professional
    occupation: z.enum(occupationTypes, "Please choose what best describes you"),
    organisation: z.string().trim().max(100).optional(),
    industry: z.string().trim().min(2, "Please tell us your industry or field").max(60),
    bio: z
      .string()
      .trim()
      .min(20, "A couple of sentences please (at least 20 characters)")
      .max(500, "Please keep it under 500 characters"),
    // Step 3: Interests
    interests: z.array(z.enum(verticalSlugs)).min(1, "Pick at least one area you are interested in"),
    referral: z.enum(referralSources, "Please tell us how you heard about us"),
    consent: z.literal(true, "Please agree so our team can contact you"),
  });

export type MembershipInput = z.input<typeof membershipSchema>;
export type MembershipApplication = z.output<typeof membershipSchema>;

/** Fields validated before leaving each step. */
export const membershipSteps = [
  { id: "personal", title: "Personal", heading: "About you", fields: ["fullName", "phone", "email", "city", "ageGroup"] },
  { id: "professional", title: "Professional", heading: "Your work", fields: ["occupation", "organisation", "industry", "bio"] },
  { id: "interests", title: "Interests", heading: "Your interests", fields: ["interests", "referral", "consent"] },
] as const satisfies ReadonlyArray<{ id: string; title: string; heading: string; fields: ReadonlyArray<keyof MembershipInput> }>;

