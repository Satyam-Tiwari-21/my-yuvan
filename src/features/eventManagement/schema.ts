import { z } from "zod";
import { budgetRanges, eventTypes, guestRanges } from "@/data/eventManagement";
import { cityField, emailField, nameField, phoneField } from "@/lib/validation";

export const eventEnquirySchema = z.object({
  name: nameField,
  organisation: z.string().trim().max(100).optional(),
  phone: phoneField,
  email: emailField,
  eventType: z.enum(eventTypes, "Please choose the type of event"),
  eventDate: z
    .string()
    .optional()
    .refine((v) => {
      if (!v) return true;
      const d = new Date(`${v}T23:59:59`);
      return !Number.isNaN(d.getTime()) && d.getTime() >= Date.now();
    }, "Please choose a date in the future, or leave it blank"),
  city: cityField,
  guests: z.enum(guestRanges, "Please choose an estimate"),
  budget: z.enum(budgetRanges, "Please choose a range"),
  details: z
    .string()
    .trim()
    .min(20, "Tell us a little more (at least 20 characters)")
    .max(1000, "Please keep it under 1,000 characters"),
  consent: z.literal(true, "Please agree so our team can contact you"),
});
export type EventEnquiry = z.output<typeof eventEnquirySchema>;
