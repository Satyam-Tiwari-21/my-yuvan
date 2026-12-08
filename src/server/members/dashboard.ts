import "server-only";
import { redirect } from "next/navigation";
import { formDef, summarize, type FormKind } from "@/lib/forms";
import { normalizeIndianPhone } from "@/lib/validation";
import { getStore } from "../db";
import type { MembershipRecord, Submission, SubmissionStatus } from "../db/types";
import { readMemberSession, type MemberIdentity } from "./session";

/**
 * Data access for the member dashboard. Everything is scoped to what the member
 * verified at login (their mobile number or their email address); nothing else
 * can be requested. Submissions are never matched across the two, because anyone
 * can type someone else's number or email into a public form.
 */

export async function requireMember(): Promise<MemberIdentity> {
  const session = await readMemberSession();
  if (!session) redirect("/account/login");
  return session.email !== undefined ? { email: session.email } : { phone: session.phone };
}

const maskPhone = (p: string) => `+91 ******${p.slice(-4)}`;
const maskEmail = (e: string) => e.replace(/^(.)[^@]*@/, "$1***@");

export type DashboardRequest = {
  reference: string;
  label: string;
  submittedAt: string;
  status: string;
  sensitive: boolean;
};

export type Dashboard = {
  /** What they logged in with, masked for display ("+91 ******1234" or "a***@example.com"). */
  loginLabel: string;
  /** The mobile number from their application (or the one they logged in with), or "". */
  phone: string;
  name: string;
  email: string;
  city: string;
  application: null | {
    reference: string;
    submittedAt: string;
    membership: MembershipRecord;
  };
  requests: DashboardRequest[];
};

/** Plain-language status for members (staff statuses are internal). */
const memberStatus: Record<SubmissionStatus, string> = {
  new: "Received",
  in_progress: "In progress",
  done: "Completed",
  archived: "Closed",
};

export async function getDashboard(): Promise<Dashboard> {
  const who = await requireMember();
  const store = await getStore();
  const subs =
    who.email !== undefined ? await store.listSubmissionsByEmail(who.email) : await store.listSubmissionsByPhone(who.phone);

  const membershipSub = subs.find((s) => s.kind === "membership") ?? null;
  const contactSource: Submission | undefined = membershipSub ?? subs[0];
  const contact = contactSource ? summarize(contactSource.payload) : null;

  let application: Dashboard["application"] = null;
  if (membershipSub) {
    const membership =
      (await store.getMembership(membershipSub.id)) ??
      ({
        submissionId: membershipSub.id,
        stage: "applied",
        memberNumber: null,
        chapter: null,
        validUntil: null,
        feeStatus: "pending",
        reviewAt: null,
        updatedAt: membershipSub.createdAt,
      } satisfies MembershipRecord);
    application = { reference: membershipSub.reference, submittedAt: membershipSub.createdAt, membership };
  }

  const requests = subs
    .filter((s) => s.id !== membershipSub?.id)
    .map((s) => ({
      reference: s.reference,
      label: s.kind === "membership" ? "Earlier membership application" : formDef(s.kind as FormKind).label,
      submittedAt: s.createdAt,
      status: memberStatus[s.status],
      sensitive: s.sensitive,
    }));

  const phone = who.phone ?? (contactSource ? normalizeIndianPhone(String(contactSource.payload.phone ?? "")) : null) ?? "";
  return {
    loginLabel: who.email !== undefined ? maskEmail(who.email) : maskPhone(who.phone),
    phone,
    name: contact?.name && contact.name !== "(no name)" ? contact.name : "",
    email: contact?.email ?? "",
    city: contact?.city ?? "",
    application,
    requests,
  };
}
