import { z } from "zod";
import { businessSectors } from "@/data/business";
import { cityField, emailField, nameField, phoneField } from "@/lib/validation";

const consent = z.literal(true, "Please agree so our team can contact you");
const optionalText = (max: number) => z.string().trim().max(max, `Please keep this under ${max} characters`).optional();

export const memberStatusOptions = ["Yes, I am a member", "I have applied", "Not yet"] as const;

export const businessListingSchema = z.object({
  ownerName: nameField,
  businessName: z.string().trim().min(2, "Please enter the business name").max(100),
  phone: phoneField,
  email: emailField,
  city: cityField,
  sector: z.enum(businessSectors, "Please choose a sector"),
  description: z
    .string()
    .trim()
    .min(20, "Tell us a little more (at least 20 characters)")
    .max(600, "Please keep it under 600 characters"),
  lookingFor: optionalText(300),
  website: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === "" || /^(https?:\/\/)?[\w-]+(\.[\w-]+)+\S*$/i.test(v), "Enter a valid website or leave it blank")
    .optional(),
  memberStatus: z.enum(memberStatusOptions, "Please choose one"),
  consent,
});
export type BusinessListing = z.output<typeof businessListingSchema>;

export const referralNeeds = [
  "A supplier or manufacturer",
  "A service provider",
  "A business partner",
  "Customers or distributors",
  "A professional (CA, lawyer, doctor…)",
  "Something else",
] as const;

export const referralRequestSchema = z.object({
  name: nameField,
  phone: phoneField,
  email: emailField,
  city: cityField,
  need: z.enum(referralNeeds, "Please choose what you are looking for"),
  details: z
    .string()
    .trim()
    .min(10, "A short description please (at least 10 characters)")
    .max(600, "Please keep it under 600 characters"),
  consent,
});
export type ReferralRequest = z.output<typeof referralRequestSchema>;
