import "server-only";
import { redirect } from "next/navigation";
import { formDef, summarize, type FormKind } from "@/lib/forms";
import { getStore } from "../db";
import type { MembershipRecord, Submission, SubmissionStatus } from "../db/types";
import { readMemberSession } from "./session";

/**
 * Data access for the member dashboard. Everything is scoped to the verified
 * mobile number in the member's session; nothing else can be requested.
 */

export async function requireMember(): Promise<{ phone: string }> {
  const session = await readMemberSession();
  if (!session) redirect("/account/login");
  return { phone: session.phone };
}

export type DashboardRequest = {
  reference: string;
  label: string;
  submittedAt: string;
  status: string;
  sensitive: boolean;
};

export type Dashboard = {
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
  const { phone } = await requireMember();
  const store = await getStore();
  const subs = await store.listSubmissionsByPhone(phone);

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

  return {
    phone,
    name: contact?.name && contact.name !== "(no name)" ? contact.name : "",
    email: contact?.email ?? "",
    city: contact?.city ?? "",
    application,
    requests,
  };
}
