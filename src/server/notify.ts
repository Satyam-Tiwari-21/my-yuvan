import "server-only";
import { siteUrl } from "@/data/site";
import { formDef, type FormKind } from "@/lib/forms";
import type { Submission } from "./db/types";

/**
 * Team alerts for new submissions.
 *
 * Email via Resend (free tier) when these are set:
 *   RESEND_API_KEY      API key from resend.com
 *   ALERT_EMAIL_FROM    a sender on your verified domain, e.g. "My Yuvan <alerts@yourdomain.com>"
 *   ALERT_EMAIL_TO      default recipients, comma-separated
 *   ALERT_EMAIL_<ROLE>  optional per-team recipients, e.g. ALERT_EMAIL_WELFARE=a@x.com,b@y.com
 *                       (roles: MEMBERSHIP, EVENTS, MATCHMAKING, WELFARE, BUSINESS, CAREERS, PARTNERSHIPS, GENERAL)
 *
 * PRIVACY: the email carries no personal details, only the form type, reference,
 * time and a link to the (password-protected) admin. Staff read the details there.
 * Without a key, a one-line alert is logged on the server instead.
 */

const recipientsFor = (role: string): string[] =>
  (process.env[`ALERT_EMAIL_${role.toUpperCase()}`] || process.env.ALERT_EMAIL_TO || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export async function notifyTeam(sub: Submission) {
  const def = formDef(sub.kind as FormKind);
  const link = `${siteUrl}/admin/submissions/${sub.id}`;
  const when = new Date(sub.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

  const key = process.env.RESEND_API_KEY;
  const from = process.env.ALERT_EMAIL_FROM;
  const to = recipientsFor(def.role);

  if (!key || !from || to.length === 0) {
    console.info(`[notify:${def.role}] New ${def.label} ${sub.reference} (email alerts not configured)`);
    return;
  }

  const subject = `New ${def.label}: ${sub.reference}`;
  const text = [
    `A new ${def.label.toLowerCase()} was submitted on the My Yuvan website.`,
    "",
    `Reference: ${sub.reference}`,
    `Received: ${when}`,
    sub.sensitive ? "This submission is confidential. Open it only in the admin dashboard." : "",
    "",
    `Open it in the admin: ${link}`,
    "",
    "For privacy, personal details are not included in this email.",
  ]
    .filter((l, i, a) => l !== "" || a[i - 1] !== "")
    .join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}: ${await res.text().catch(() => "")}`);
}
