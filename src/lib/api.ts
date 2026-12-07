/**
 * API layer used by every form on the site.
 *
 * Phase 2 foundation: each function POSTs to /api/submissions, where the server
 * re-validates with the same Zod schema (src/lib/forms.ts), stores the submission
 * (local SQLite in development, Supabase in production) and returns a reference.
 * Components never call fetch directly; they only call these functions.
 */
import type { BusinessListing, ReferralRequest } from "@/features/business/schema";
import type { Mentee, Mentor } from "@/features/careers/schema";
import type { Enquiry, NotifyRequest } from "@/features/contact/schema";
import type { DriveAccessRequest } from "@/features/driveAccess/schema";
import type { EventEnquiry } from "@/features/eventManagement/schema";
import type { EventInterest } from "@/features/events/schema";
import type { BrandFeature, SponsorEnquiry } from "@/features/houseOfBrands/schema";
import type { Biodata } from "@/features/matrimony/schema";
import type { MembershipApplication } from "@/features/membership/schema";
import type { ChapterInterest, HelpOffer, SupportRequest } from "@/features/welfare/schema";
import type { FormKind } from "./forms";
import { getTurnstileToken } from "./turnstile";

export type ApiResult = { ok: true; reference: string } | { ok: false; error: string };

const GENERIC_ERROR = "Something went wrong. Please try again, or call us if it keeps happening.";

async function send(kind: FormKind, data: unknown): Promise<ApiResult> {
  try {
    // Bot check (only when Cloudflare Turnstile is configured).
    const turnstileToken = await getTurnstileToken();
    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, data, turnstileToken }),
    });
    const body = (await res.json().catch(() => null)) as ApiResult | null;
    if (body && typeof body === "object" && "ok" in body) return body;
    return { ok: false, error: GENERIC_ERROR };
  } catch {
    return { ok: false, error: "We could not reach the server. Please check your connection and try again." };
  }
}

export const submitMembershipApplication = (data: MembershipApplication) => send("membership", data);
/** Google Drive access: a team member verifies the person, then the link is emailed to them. */
export const submitDriveAccessRequest = (data: DriveAccessRequest) => send("drive-access", data);
export const submitEventInterest = (data: EventInterest) => send("event-interest", data);
export const submitEnquiry = (data: Enquiry) => send("enquiry", data);
export const submitNotifyRequest = (data: NotifyRequest) => send("notify", data);

/** Matrimony biodata: sensitive; visible only to the matchmaking role and admins. */
export const submitBiodata = (data: Biodata) => send("biodata", data);

/** Welfare support request: sensitive; visible only to the welfare committee and admins. */
export const submitSupportRequest = (data: SupportRequest) => send("support-request", data);
export const submitHelpOffer = (data: HelpOffer) => send("help-offer", data);
export const submitChapterInterest = (data: ChapterInterest) => send("chapter-interest", data);

export const submitBusinessListing = (data: BusinessListing) => send("business-listing", data);
export const submitReferralRequest = (data: ReferralRequest) => send("referral-request", data);

export const submitMenteeRequest = (data: Mentee) => send("mentee", data);
export const submitMentorOffer = (data: Mentor) => send("mentor", data);

export const submitEventEnquiry = (data: EventEnquiry) => send("event-enquiry", data);

export const submitSponsorEnquiry = (data: SponsorEnquiry) => send("sponsor", data);
export const submitBrandFeature = (data: BrandFeature) => send("brand-feature", data);
