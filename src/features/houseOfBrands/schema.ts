import { z } from "zod";
import { brandCategories, sponsorBudgets, sponsorInterests } from "@/data/houseOfBrands";
import { memberStatusOptions } from "@/features/business/schema";
import { cityField, emailField, nameField, phoneField } from "@/lib/validation";

const consent = z.literal(true, "Please agree so our team can contact you");
const optionalLink = z
  .string()
  .trim()
  .max(200)
  .refine((v) => v === "" || /^(https?:\/\/)?[\w-]+(\.[\w-]+)+\S*$/i.test(v), "Enter a valid link or leave it blank")
  .optional();

export const mediaKitOption = ["Send me the media kit when it is ready"] as const;

export const sponsorSchema = z.object({
  contactName: nameField,
  company: z.string().trim().min(2, "Please enter the company or brand").max(100),
  designation: z.string().trim().max(80).optional(),
  phone: phoneField,
  email: emailField,
  city: cityField,
  interests: z.array(z.enum(sponsorInterests)).min(1, "Choose at least one"),
  budget: z.enum(sponsorBudgets, "Please choose a range"),
  message: z.string().trim().max(800, "Please keep it under 800 characters").optional(),
  mediaKit: z.array(z.enum(mediaKitOption)).optional(),
  consent,
});
export type SponsorEnquiry = z.output<typeof sponsorSchema>;

export const brandFeatureSchema = z.object({
  founderName: nameField,
  brandName: z.string().trim().min(2, "Please enter the brand name").max(100),
  phone: phoneField,
  email: emailField,
  city: cityField,
  category: z.enum(brandCategories, "Please choose a category"),
  description: z
    .string()
    .trim()
    .min(20, "Tell us a little more (at least 20 characters)")
    .max(600, "Please keep it under 600 characters"),
  link: optionalLink,
  memberStatus: z.enum(memberStatusOptions, "Please choose one"),
  consent,
});
export type BrandFeature = z.output<typeof brandFeatureSchema>;
