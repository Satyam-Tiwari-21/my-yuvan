import { z } from "zod";
import { emailField, phoneField } from "@/lib/validation";

export const createdByOptions = ["Self", "Parent", "Sibling", "Relative"] as const;
export const genderOptions = ["Male", "Female"] as const;
export const maritalStatusOptions = ["Never married", "Divorced", "Widowed", "Awaiting divorce"] as const;
export const incomeOptions = [
  "Prefer not to say",
  "Under ₹5 lakh",
  "₹5–10 lakh",
  "₹10–20 lakh",
  "₹20–50 lakh",
  "₹50 lakh and above",
] as const;
export const dietOptions = ["Vegetarian", "Eggetarian", "Non-vegetarian"] as const;
export const manglikOptions = ["No", "Yes", "Partially", "Don't know"] as const;

/** 4'6" to 6'6" in 1-inch steps, e.g. value "5-4", label "5′ 4″ (163 cm)". */
export const heightOptions = Array.from({ length: 25 }, (_, i) => {
  const inches = 54 + i;
  const ft = Math.floor(inches / 12);
  const inch = inches % 12;
  return { value: `${ft}-${inch}`, label: `${ft}′ ${inch}″ (${Math.round(inches * 2.54)} cm)` };
});

/** Partner age options as strings for <select>. */
export const ageOptions = Array.from({ length: 43 }, (_, i) => String(18 + i));

/** Legal minimum marriage age in India: 21 for men, 18 for women. */
const MIN_AGE = { Male: 21, Female: 18 } as const;

export function ageFrom(dob: string, today = new Date()): number | null {
  const d = new Date(`${dob}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  let age = today.getFullYear() - d.getFullYear();
  const m = today.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age--;
  return age;
}

const optionalText = (max: number) => z.string().trim().max(max, `Please keep this under ${max} characters`).optional();
const optionalChoice = <T extends readonly [string, ...string[]]>(options: T) =>
  z.union([z.literal(""), z.enum(options)]).optional();

/** Run object-level checks even while fields on other steps are still empty. */
const always = { when: () => true };

export const biodataSchema = z
  .object({
    // Step 1: Candidate
    createdBy: z.enum(createdByOptions, "Please tell us who is filling in this form"),
    fullName: z.string().trim().min(2, "Please enter the candidate's full name").max(80, "That name is a little long; please shorten it"),
    gender: z.enum(genderOptions, "Please choose one"),
    dob: z.string().min(1, "Please enter the date of birth").refine((v) => ageFrom(v) !== null, "Please enter a valid date"),
    height: z.string().min(1, "Please choose a height"),
    maritalStatus: z.enum(maritalStatusOptions, "Please choose one"),
    city: z.string().trim().min(2, "Please enter the candidate's current city").max(60, "Please keep this under 60 characters"),
    // Step 2: Background
    education: z.string().trim().min(2, "Please enter the highest qualification").max(100),
    profession: z.string().trim().min(2, "Please enter the profession or current status").max(100),
    income: optionalChoice(incomeOptions),
    fatherOccupation: z.string().trim().min(2, "Please enter the father's occupation").max(100),
    motherOccupation: optionalText(100),
    siblings: optionalText(150),
    gotra: optionalText(60),
    nativePlace: optionalText(60),
    diet: optionalChoice(dietOptions),
    manglik: optionalChoice(manglikOptions),
    // Step 3: Preferences
    partnerAgeMin: z.string().min(1, "Choose a minimum age"),
    partnerAgeMax: z.string().min(1, "Choose a maximum age"),
    partnerCities: optionalText(120),
    about: z
      .string()
      .trim()
      .min(20, "A few lines please (at least 20 characters)")
      .max(800, "Please keep it under 800 characters"),
    // Step 4: Contact & consent
    contactName: optionalText(80),
    phone: phoneField,
    email: emailField,
    consentContact: z.literal(true, "Please agree so our team can call you"),
    consentAccuracy: z.literal(true, "Please confirm before submitting"),
  })
  .refine(
    (d) => {
      if (!d.dob || !(d.gender in MIN_AGE)) return true;
      const age = ageFrom(d.dob);
      return age === null || (age >= MIN_AGE[d.gender] && age <= 75);
    },
    { path: ["dob"], message: "The candidate must be of legal marriageable age (21 for men, 18 for women)", ...always },
  )
  .refine((d) => !d.partnerAgeMin || !d.partnerAgeMax || Number(d.partnerAgeMin) <= Number(d.partnerAgeMax), {
    path: ["partnerAgeMax"],
    message: "Maximum age must be the same as or above the minimum",
    ...always,
  })
  .refine((d) => d.createdBy === "Self" || !d.createdBy || (d.contactName?.trim().length ?? 0) >= 2, {
    path: ["contactName"],
    message: "Please enter your name so we know who to ask for",
    ...always,
  });

export type BiodataInput = z.input<typeof biodataSchema>;
export type Biodata = z.output<typeof biodataSchema>;

export const biodataSteps = [
  {
    id: "candidate",
    title: "Candidate",
    heading: "About the candidate",
    fields: ["createdBy", "fullName", "gender", "dob", "height", "maritalStatus", "city"],
  },
  {
    id: "background",
    title: "Background",
    heading: "Education, work & family",
    fields: [
      "education",
      "profession",
      "income",
      "fatherOccupation",
      "motherOccupation",
      "siblings",
      "gotra",
      "nativePlace",
      "diet",
      "manglik",
    ],
  },
  {
    id: "preferences",
    title: "Preferences",
    heading: "Partner preferences",
    fields: ["partnerAgeMin", "partnerAgeMax", "partnerCities", "about"],
  },
  {
    id: "contact",
    title: "Contact",
    heading: "Contact & consent",
    fields: ["contactName", "phone", "email", "consentContact", "consentAccuracy"],
  },
] as const satisfies ReadonlyArray<{ id: string; title: string; heading: string; fields: ReadonlyArray<keyof BiodataInput> }>;
