"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import {
  feeStatuses,
  membershipStages,
  submissionStatuses,
  type FeeStatus,
  type MembershipStage,
  type SubmissionStatus,
} from "@/server/db/types";
import { getStore } from "@/server/db";
import { verifyPassword } from "@/server/auth/password";
import { clearSession, createSession } from "@/server/auth/session";
import { getSubmissionForStaff, requireStaff } from "@/server/auth/dal";
import { driveAccessLink } from "@/server/driveAccess";
import { emailConfigured, sendDriveAccessEmail, sendMembershipApprovedEmail } from "@/server/notify";
import { membershipFeePaise } from "@/server/payments/membership";
import { onlinePaymentEnabled } from "@/server/payments/razorpay";
import { formatINR } from "@/lib/utils";
import { clientIp, rateLimit } from "@/server/rateLimit";
import { DRIVE_LINK_SENT_NOTE, deletionReasons } from "./constants";

export type LoginState = { error?: string; email?: string; ok?: boolean };

/** Email + password login for staff. Rate-limited per IP and per email. */
export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password.", email };

  const ip = clientIp(await headers());
  const byIp = rateLimit(`login-ip:${ip}`, 20, 15 * 60_000);
  const byEmail = rateLimit(`login-email:${email}`, 8, 15 * 60_000);
  if (!byIp.ok || !byEmail.ok) return { error: "Too many attempts. Please wait 15 minutes and try again.", email };

  const store = await getStore();
  const staff = await store.findStaffByEmail(email);
  // Same message whether the email or the password is wrong.
  if (!staff || !staff.active || !(await verifyPassword(password, staff.passwordHash))) {
    return { error: "That email and password don't match an active staff account.", email };
  }
  await store.touchStaffLogin(staff.id);
  await createSession(staff.id);
  // The client does a full page load to /admin (see LoginForm), so no pages
  // cached in the browser from a previous person's session can be shown.
  return { ok: true };
}

/** Clears the session. The client then does a full page load (see LogoutButton). */
export async function logout() {
  await clearSession();
}

/** Change a submission's status; records who did it as a note. */
export async function setStatus(formData: FormData) {
  const staff = await requireStaff();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as SubmissionStatus;
  if (!submissionStatuses.includes(status)) return;
  const sub = await getSubmissionForStaff(staff, id);
  if (!sub || sub.status === status) return;
  const store = await getStore();
  await store.updateStatus(id, status);
  const label = { new: "New", in_progress: "In progress", done: "Done", archived: "Archived" };
  await store.addNote(id, staff.name, `Status changed from ${label[sub.status]} to ${label[status]}.`);
  revalidatePath(`/admin/submissions/${id}`);
}

/** Add an internal note to a submission. */
export async function addNote(formData: FormData) {
  const staff = await requireStaff();
  const id = String(formData.get("id") ?? "");
  const body = String(formData.get("note") ?? "").trim().slice(0, 2000);
  if (!body) return;
  const sub = await getSubmissionForStaff(staff, id);
  if (!sub) return;
  const store = await getStore();
  await store.addNote(id, staff.name, body);
  revalidatePath(`/admin/submissions/${id}`);
}

export type DeleteState = { error?: string };

/**
 * Permanently delete a submission and its notes. Admins only.
 * The admin must type the reference number to confirm. A deletion-log entry is
 * kept with the reference, form type, who and why, but no personal data.
 */
export async function deleteSubmission(_prev: DeleteState, formData: FormData): Promise<DeleteState> {
  const staff = await requireStaff();
  if (!staff.roles.includes("admin")) return { error: "Only administrators can permanently delete submissions." };

  const id = String(formData.get("id") ?? "");
  const typed = String(formData.get("confirm") ?? "").trim().toUpperCase();
  const reason = String(formData.get("reason") ?? "");
  if (!(deletionReasons as readonly string[]).includes(reason)) return { error: "Choose a reason for deleting." };

  const sub = await getSubmissionForStaff(staff, id);
  if (!sub) return { error: "This submission no longer exists." };
  if (typed !== sub.reference) return { error: `Type the reference ${sub.reference} exactly to confirm.` };

  const store = await getStore();
  await store.deleteSubmission(sub.id, {
    reference: sub.reference,
    kind: sub.kind,
    deletedBy: `${staff.name} <${staff.email}>`,
    reason,
  });
  revalidatePath("/admin");
  redirect(`/admin?deleted=${encodeURIComponent(sub.reference)}`);
}

const stageLabel: Record<MembershipStage, string> = {
  applied: "Applied",
  review: "Review call",
  approved: "Approved",
  declined: "Declined",
};

/**
 * Update the membership lifecycle of a membership application (what the member
 * sees on their dashboard). Allowed for staff who can see membership applications.
 */
export async function saveMembership(formData: FormData) {
  const staff = await requireStaff();
  const id = String(formData.get("id") ?? "");
  const sub = await getSubmissionForStaff(staff, id);
  if (!sub || sub.kind !== "membership") return;

  const stage = String(formData.get("stage") ?? "") as MembershipStage;
  const feeStatus = String(formData.get("feeStatus") ?? "") as FeeStatus;
  if (!membershipStages.includes(stage) || !feeStatuses.includes(feeStatus)) return;

  const chapter = String(formData.get("chapter") ?? "").trim().slice(0, 60) || null;
  let validUntil = String(formData.get("validUntil") ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(validUntil)) validUntil = "";
  // Approving without a date: valid for one year from today.
  if (stage === "approved" && !validUntil) {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    validUntil = d.toISOString().slice(0, 10);
  }
  // <input type="datetime-local"> has no time zone; staff enter Indian time.
  const reviewRaw = String(formData.get("reviewAt") ?? "").trim();
  const reviewAt = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(reviewRaw) ? `${reviewRaw}:00+05:30` : null;

  const store = await getStore();
  const before = await store.getMembership(id);
  const saved = await store.saveMembership(id, { stage, chapter, validUntil: validUntil || null, feeStatus, reviewAt });
  const changes = [
    before?.stage !== saved.stage ? `stage ${stageLabel[saved.stage]}` : null,
    !before?.memberNumber && saved.memberNumber ? `member number ${saved.memberNumber}` : null,
    before?.chapter !== saved.chapter && saved.chapter ? `chapter ${saved.chapter}` : null,
    (before ? before.feeStatus !== saved.feeStatus : saved.feeStatus !== "pending") ? `fee ${saved.feeStatus}` : null,
    before?.validUntil !== saved.validUntil && saved.validUntil ? `valid until ${saved.validUntil}` : null,
    (before?.reviewAt ?? null) !== saved.reviewAt && saved.reviewAt ? "review call booked" : null,
  ].filter(Boolean);
  if (changes.length) await store.addNote(id, staff.name, `Membership updated: ${changes.join(", ")}.`);

  // Newly approved: tell the applicant by email, with a link to log in (and pay, if the fee is pending).
  if (before?.stage !== "approved" && saved.stage === "approved") {
    await store.addNote(id, "Website", await emailApproval(sub.payload, saved));
  }
  revalidatePath(`/admin/submissions/${id}`);
}

/** Send the "membership approved" email and say what happened, for the application's notes. */
async function emailApproval(
  payload: Record<string, unknown>,
  m: { memberNumber: string | null; chapter: string | null; feeStatus: FeeStatus },
): Promise<string> {
  const to = String(payload.email ?? "").trim();
  if (!to) return "Approval email not sent: the application has no email address. Please call the member.";
  if (!emailConfigured()) return "Approval email not sent: email isn't set up on the website. Please call the member.";
  try {
    await sendMembershipApprovedEmail({
      to,
      name: String(payload.fullName ?? ""),
      memberNumber: m.memberNumber,
      chapter: m.chapter,
      payOnline: m.feeStatus === "pending" && onlinePaymentEnabled() ? formatINR(membershipFeePaise() / 100) : null,
    });
    return "Approval email sent to the applicant, with a link to log in" + (m.feeStatus === "pending" && onlinePaymentEnabled() ? " and pay." : ".");
  } catch (e) {
    console.error("[admin] approval email failed:", e);
    return "Approval email could not be sent (the email service refused it). Please call the member.";
  }
}

export type DriveAccessState = { error?: string; sent?: string };

/**
 * Approve a Google Drive access request (/directory): email the DRIVE_ACCESS_URL link to the
 * address the person gave, mark the request Done and log it as a note.
 */
export async function approveDriveAccess(_prev: DriveAccessState, formData: FormData): Promise<DriveAccessState> {
  const staff = await requireStaff();
  const id = String(formData.get("id") ?? "");
  const sub = await getSubmissionForStaff(staff, id);
  if (!sub || sub.kind !== "drive-access") return { error: "This request no longer exists." };

  const link = driveAccessLink();
  if (!link) return { error: "The Google Drive link (DRIVE_ACCESS_URL) is not set up, so nothing was sent." };
  const email = typeof sub.payload.email === "string" ? sub.payload.email : "";
  const name = typeof sub.payload.fullName === "string" ? sub.payload.fullName : "";
  if (!email) return { error: "This request has no email address." };

  try {
    await sendDriveAccessEmail({ to: email, name, link });
  } catch (e) {
    console.error("[drive-access] email failed", e);
    const notSetUp = String(e).includes("not set up");
    return {
      error: notSetUp
        ? "Email sending is not set up yet (Resend keys missing), so nothing was sent."
        : "The email could not be sent. Please try again in a minute.",
    };
  }

  const store = await getStore();
  if (sub.status !== "done") await store.updateStatus(id, "done");
  await store.addNote(id, staff.name, `${DRIVE_LINK_SENT_NOTE} to ${email}.`);
  revalidatePath(`/admin/submissions/${id}`);
  revalidatePath("/admin");
  return { sent: email };
}

/** Decline a Google Drive access request: no email is sent; the request is archived. */
export async function declineDriveAccess(formData: FormData) {
  const staff = await requireStaff();
  const id = String(formData.get("id") ?? "");
  const sub = await getSubmissionForStaff(staff, id);
  if (!sub || sub.kind !== "drive-access" || sub.status === "archived") return;
  const store = await getStore();
  await store.updateStatus(id, "archived");
  await store.addNote(id, staff.name, "Not verified. Drive access declined; no link sent.");
  revalidatePath(`/admin/submissions/${id}`);
  revalidatePath("/admin");
}
