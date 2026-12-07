import type { z } from "zod";
import { businessListingSchema, referralRequestSchema } from "@/features/business/schema";
import { menteeSchema, mentorSchema } from "@/features/careers/schema";
import { enquirySchema, notifySchema } from "@/features/contact/schema";
import { driveAccessSchema } from "@/features/driveAccess/schema";
import { eventEnquirySchema } from "@/features/eventManagement/schema";
import { eventInterestSchema } from "@/features/events/schema";
import { brandFeatureSchema, sponsorSchema } from "@/features/houseOfBrands/schema";
import { biodataSchema } from "@/features/matrimony/schema";
import { membershipSchema } from "@/features/membership/schema";
import { chapterInterestSchema, helpOfferSchema, supportRequestSchema } from "@/features/welfare/schema";

/**
 * FORM REGISTRY: every form on the site, in one place.
 * Used by the browser (to submit) and the server (to validate, store and
 * decide which team role may see each submission in the admin dashboard).
 */

/** Team roles. "admin" sees everything. */
export const staffRoles = {
  admin: "Administrator (everything)",
  membership: "Membership & chapters",
  events: "Events",
  matchmaking: "Matchmaking (sensitive)",
  welfare: "Welfare committee (sensitive)",
  business: "Business networking",
  careers: "Skill & career",
  partnerships: "Brands, sponsors & event services",
  general: "General enquiries",
} as const;
export type StaffRole = keyof typeof staffRoles;

type FormDef = {
  label: string;
  /** Short prefix for reference numbers, e.g. "MY-7K2Q9D". */
  prefix: string;
  role: Exclude<StaffRole, "admin">;
  /** Sensitive submissions are visible only to their role and admins. */
  sensitive?: boolean;
  schema: z.ZodType;
};

export const formRegistry = {
  membership: { label: "Membership application", prefix: "MY", role: "membership", schema: membershipSchema },
  "drive-access": { label: "Google Drive access request", prefix: "GD", role: "membership", schema: driveAccessSchema },
  "chapter-interest": { label: "Start a chapter", prefix: "CH", role: "membership", schema: chapterInterestSchema },
  "event-interest": { label: "Event interest", prefix: "EV", role: "events", schema: eventInterestSchema },
  biodata: { label: "Matrimony biodata", prefix: "MB", role: "matchmaking", sensitive: true, schema: biodataSchema },
  "support-request": {
    label: "Welfare support request",
    prefix: "WS",
    role: "welfare",
    sensitive: true,
    schema: supportRequestSchema,
  },
  "help-offer": { label: "Offer to help", prefix: "WH", role: "welfare", schema: helpOfferSchema },
  "business-listing": { label: "Business listing", prefix: "BL", role: "business", schema: businessListingSchema },
  "referral-request": { label: "Referral request", prefix: "BR", role: "business", schema: referralRequestSchema },
  mentee: { label: "Mentoring request", prefix: "CM", role: "careers", schema: menteeSchema },
  mentor: { label: "Mentor offer", prefix: "CO", role: "careers", schema: mentorSchema },
  "event-enquiry": { label: "Event planning enquiry", prefix: "EM", role: "partnerships", schema: eventEnquirySchema },
  sponsor: { label: "Sponsor / advertise", prefix: "HS", role: "partnerships", schema: sponsorSchema },
  "brand-feature": { label: "Feature my brand", prefix: "HB", role: "partnerships", schema: brandFeatureSchema },
  enquiry: { label: "Contact enquiry", prefix: "EQ", role: "general", schema: enquirySchema },
  notify: { label: "Notify me", prefix: "NT", role: "general", schema: notifySchema },
} satisfies Record<string, FormDef>;

export type FormKind = keyof typeof formRegistry;
export const formKinds = Object.keys(formRegistry) as FormKind[];
export const isFormKind = (k: string): k is FormKind => k in formRegistry;
export const formDef = (k: FormKind): FormDef => formRegistry[k];

/** Kinds a staff member with these roles may see. */
export function kindsForRoles(roles: readonly string[]): FormKind[] {
  if (roles.includes("admin")) return formKinds;
  return formKinds.filter((k) => roles.includes(formDef(k).role));
}

/** Version of the consent wording/privacy policy each submission was made under. */
export const CONSENT_VERSION = "2026-12-05";

/** Pull a readable name / contact out of any form's payload for list views. */
export function summarize(payload: Record<string, unknown>) {
  const pick = (...keys: string[]) => {
    for (const k of keys) {
      const v = payload[k];
      if (typeof v === "string" && v.trim()) return v.trim();
    }
    return "";
  };
  return {
    name: pick("fullName", "name", "ownerName", "contactName", "founderName", "email") || "(no name)",
    phone: pick("phone"),
    email: pick("email"),
    city: pick("city", "cityOther"),
  };
}
