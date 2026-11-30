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
import { clientIp, rateLimit } from "@/server/rateLimit";
import { deletionReasons } from "./constants";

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
  revalidatePath(`/admin/submissions/${id}`);
}
