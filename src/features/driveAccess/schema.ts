import { z } from "zod";
import { membershipSchema } from "@/features/membership/schema";

/**
 * Request for the My Yuvan Google Drive folder.
 * A short version of the membership application: only what the team needs to
 * recognise the person and email them the link once verified.
 */
export const driveAccessSchema = membershipSchema
  .pick({ fullName: true, phone: true, email: true, city: true, occupation: true })
  .extend({
    consent: z.literal(true, "Please agree so our team can verify you and email the link"),
  });

export type DriveAccessInput = z.input<typeof driveAccessSchema>;
export type DriveAccessRequest = z.output<typeof driveAccessSchema>;
