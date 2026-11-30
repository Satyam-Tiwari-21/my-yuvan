import { z } from "zod";
import { emailField, nameField, phoneField } from "@/lib/validation";

export const enquiryTypes = ["Membership", "Sponsorship", "Partnership", "Events", "Other"] as const;

export const enquirySchema = z.object({
  name: nameField,
  phone: phoneField,
  email: emailField,
  type: z.enum(enquiryTypes, "Please choose an enquiry type"),
  message: z
    .string()
    .trim()
    .min(10, "Please add a short message (at least 10 characters)")
    .max(1000, "Please keep it under 1,000 characters"),
});

export type EnquiryInput = z.input<typeof enquirySchema>;
export type Enquiry = z.output<typeof enquirySchema>;

export const notifySchema = z.object({
  email: emailField,
  topic: z.string().min(1),
});

export type NotifyInput = z.input<typeof notifySchema>;
export type NotifyRequest = z.output<typeof notifySchema>;
