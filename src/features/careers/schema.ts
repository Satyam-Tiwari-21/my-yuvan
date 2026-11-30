import { z } from "zod";
import { cityField, emailField, nameField, phoneField } from "@/lib/validation";

const consent = z.literal(true, "Please agree so our team can contact you");

export const stageOptions = ["School student", "College student", "Recent graduate", "Working professional"] as const;
export const guidanceNeeds = [
  "Career guidance",
  "An internship",
  "Job opportunities",
  "Skill workshops",
  "Higher-studies advice",
] as const;

export const menteeSchema = z.object({
  name: nameField,
  phone: phoneField,
  email: emailField,
  city: cityField,
  stage: z.enum(stageOptions, "Please choose where you are now"),
  field: z.string().trim().min(2, "Please tell us your field of study or work").max(100),
  lookingFor: z.array(z.enum(guidanceNeeds)).min(1, "Choose at least one"),
  message: z.string().trim().max(600, "Please keep it under 600 characters").optional(),
  consent,
});
export type Mentee = z.output<typeof menteeSchema>;

export const experienceOptions = ["Under 5 years", "5–10 years", "10–20 years", "20+ years"] as const;
export const mentorOffers = [
  "One-to-one mentoring",
  "Internships at my company",
  "Mock interviews",
  "Workshops or talks",
  "Business mentoring",
] as const;
export const availabilityOptions = ["A few hours a month", "Once a quarter", "For events only"] as const;

export const mentorSchema = z.object({
  name: nameField,
  phone: phoneField,
  email: emailField,
  city: cityField,
  profession: z.string().trim().min(2, "Please tell us your profession").max(100),
  experience: z.enum(experienceOptions, "Please choose your experience"),
  offers: z.array(z.enum(mentorOffers)).min(1, "Choose at least one way to help"),
  availability: z.enum(availabilityOptions, "Please choose your availability"),
  consent,
});
export type Mentor = z.output<typeof mentorSchema>;
