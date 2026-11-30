import { z } from "zod";
import { cityField, emailField, nameField, phoneField } from "@/lib/validation";

export const guestOptions = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"] as const;

export const eventInterestSchema = z.object({
  eventSlug: z.string().min(1),
  name: nameField,
  phone: phoneField,
  email: emailField,
  city: cityField,
  guests: z.enum(guestOptions, "How many people (including you)?"),
});

export type EventInterestInput = z.input<typeof eventInterestSchema>;
export type EventInterest = z.output<typeof eventInterestSchema>;
