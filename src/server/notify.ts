import "server-only";
import { siteUrl } from "@/data/site";
import { formDef, type FormKind } from "@/lib/forms";
import type { Submission } from "./db/types";

/**
 * Team alerts for new submissions.
 *
 * Email via Resend (free tier) when these are set:
 *   RESEND_API_KEY      API key from resend.com
 *   ALERT_EMAIL_FROM    a sender on your verified domain, e.g. "My Yuvan <alerts@myyuvan.com>"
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

/** True when Resend is set up, so the site can send email. */
export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.ALERT_EMAIL_FROM);
}

/* ── Emails to applicants and members ────────────────────────────────────── */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const BODY_STYLE = "font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1f2a44";
const button = (href: string, label: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:#b45f06;color:#fff;padding:10px 20px;border-radius:999px;text-decoration:none;font-weight:bold">${esc(label)}</a>`;
const SIGNATURE = `<p>Warm regards,<br>Team My Yuvan<br><a href="${esc(siteUrl)}">${esc(siteUrl.replace(/^https?:\/\//, ""))}</a></p>`;
const firstNameOf = (name: string) => name.trim().split(/\s+/)[0] || "there";

/** Send one email through Resend. Throws if email is not configured or Resend refuses it. */
async function sendEmail({ to, subject, text, html }: { to: string; subject: string; text: string; html: string }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.ALERT_EMAIL_FROM;
  if (!key || !from) throw new Error("Email is not set up (RESEND_API_KEY and ALERT_EMAIL_FROM).");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, text, html }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}: ${await res.text().catch(() => "")}`);
}

/**
 * Email a verified person the Google Drive link they asked for (/directory).
 * Sent only when a staff member approves the request in the admin.
 * Throws if email is not configured or Resend refuses it, so the admin sees the problem.
 */
export async function sendDriveAccessEmail({ to, name, link }: { to: string; name: string; link: string }) {
  const firstName = firstNameOf(name);
  const subject = "Your My Yuvan Google Drive access";
  const text = [
    `Hi ${firstName},`,
    "",
    "Thank you for your interest in My Yuvan. Our team has verified your details, and here is your link to our Google Drive:",
    "",
    link,
    "",
    "Please keep this link to yourself and do not forward it.",
    "",
    "Warm regards,",
    "Team My Yuvan",
    siteUrl,
  ].join("\n");
  const html = `<div style="${BODY_STYLE}">
<p>Hi ${esc(firstName)},</p>
<p>Thank you for your interest in My Yuvan. Our team has verified your details, and here is your link to our Google Drive:</p>
<p>${button(link, "Open the Google Drive")}</p>
<p style="font-size:13px;color:#555">Or copy this link: ${esc(link)}</p>
<p>Please keep this link to yourself and do not forward it.</p>
${SIGNATURE}
</div>`;

  await sendEmail({ to, subject, text, html });
}

/* ── Member emails ───────────────────────────────────────────────────────── */

/** The 6-digit member login code (/account/login). Throws if it can't be sent. */
export async function sendLoginCodeEmail({ to, code }: { to: string; code: string }) {
  const subject = `${code} is your My Yuvan login code`;
  const text = [
    `Your My Yuvan login code is ${code}`,
    "",
    "Enter it on the login page within 10 minutes. Never share this code with anyone: our team will never ask for it.",
    "",
    "If you didn't try to log in, you can ignore this email.",
    "",
    "Team My Yuvan",
    siteUrl,
  ].join("\n");
  const html = `<div style="${BODY_STYLE}">
<p>Your My Yuvan login code is</p>
<p style="font-size:28px;font-weight:bold;letter-spacing:6px;color:#14213d;margin:8px 0">${esc(code)}</p>
<p>Enter it on the login page within 10 minutes. Never share this code with anyone: our team will never ask for it.</p>
<p style="font-size:13px;color:#555">If you didn't try to log in, you can ignore this email.</p>
${SIGNATURE}
</div>`;
  await sendEmail({ to, subject, text, html });
}

/**
 * Tell an applicant their membership is approved, with a link to log in (and pay, if the fee is
 * still pending). Sent when staff set the stage to Approved. Throws if it can't be sent.
 */
export async function sendMembershipApprovedEmail({
  to,
  name,
  memberNumber,
  chapter,
  payOnline,
}: {
  to: string;
  name: string;
  memberNumber: string | null;
  chapter: string | null;
  /** The fee amount to show (e.g. "₹20,000") when it is still pending and online payment is on. */
  payOnline: string | null;
}) {
  const firstName = firstNameOf(name);
  const loginUrl = `${siteUrl}/account/login`;
  const details = [memberNumber ? `Member number: ${memberNumber}` : "", chapter ? `Chapter: ${chapter}` : ""].filter(Boolean);
  const next = payOnline
    ? `To complete your membership, log in with this email address and pay your joining and first-year fee of ${payOnline} online by UPI, card, net banking or wallet.`
    : "Log in with this email address any time to see your membership card and your requests.";

  const subject = "Your My Yuvan membership is approved";
  const text = [
    `Hi ${firstName},`,
    "",
    "Congratulations! Your My Yuvan membership application has been approved.",
    ...(details.length ? ["", ...details] : []),
    "",
    next,
    "",
    `Log in: ${loginUrl}`,
    "",
    "Warm regards,",
    "Team My Yuvan",
    siteUrl,
  ].join("\n");
  const html = `<div style="${BODY_STYLE}">
<p>Hi ${esc(firstName)},</p>
<p>Congratulations! Your My Yuvan membership application has been <strong>approved</strong>.</p>
${details.length ? `<p>${details.map(esc).join("<br>")}</p>` : ""}
<p>${esc(next)}</p>
<p>${button(loginUrl, payOnline ? `Log in and pay ${payOnline}` : "Log in to My Yuvan")}</p>
<p style="font-size:13px;color:#555">Or copy this link: ${esc(loginUrl)}</p>
${SIGNATURE}
</div>`;
  await sendEmail({ to, subject, text, html });
}
