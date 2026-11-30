import { z } from "zod";

/**
 * Normalise an Indian mobile number to 10 digits.
 * Accepts "98765 43210", "+91 98765-43210", "09876543210", "919876543210".
 * Returns null if it is not a valid Indian mobile number (must start 6–9).
 */
export function normalizeIndianPhone(input: string): string | null {
  let digits = input.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+91")) digits = digits.slice(3);
  else if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export const nameField = z
  .string()
  .trim()
  .min(2, "Please enter your full name")
  .max(80, "That name is a little long; please shorten it");

export const phoneField = z
  .string()
  .trim()
  .min(1, "Please enter your mobile number")
  .refine((v) => normalizeIndianPhone(v) !== null, "Enter a valid 10-digit Indian mobile number")
  .transform((v) => normalizeIndianPhone(v) as string);

export const emailField = z
  .string()
  .trim()
  .min(1, "Please enter your email address")
  .pipe(z.email("Enter a valid email address, like name@example.com"));

export const cityField = z.string().trim().min(2, "Please enter your city").max(60);
