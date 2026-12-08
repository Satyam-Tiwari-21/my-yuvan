"use server";

import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { normalizeIndianPhone } from "@/lib/validation";
import { env, sessionSecret } from "@/server/config";
import { getStore } from "@/server/db";
import type { Submission } from "@/server/db/types";
import { clearMemberSession, createMemberSession } from "@/server/members/session";
import { SmsNotConfiguredError, sendLoginCode } from "@/server/members/sms";
import { emailConfigured, sendLoginCodeEmail } from "@/server/notify";
import { clientIp, rateLimit } from "@/server/rateLimit";

const CODE_TTL_MS = 10 * 60_000;
const MAX_ATTEMPTS = 5;

const hashCode = (phone: string, code: string) =>
  createHmac("sha256", sessionSecret()).update(`otp:${phone}:${code}`).digest("base64url");

export type MemberLoginState = {
  step: "phone" | "code";
  phone?: string;
  error?: string;
  /** Development only: the code, shown on screen because no SMS provider is connected. */
  devCode?: string;
  /** Identifies each code sent, so the client shows a fresh code form every time. */
  sentAt?: number;
  ok?: boolean;
};

/** Step 1: send a 6-digit code to the mobile number. */
export async function requestCode(_prev: MemberLoginState, formData: FormData): Promise<MemberLoginState> {
  const phone = normalizeIndianPhone(String(formData.get("phone") ?? ""));
  if (!phone) return { step: "phone", error: "Enter a valid 10-digit Indian mobile number." };

  const ip = clientIp(await headers());
  const byPhone = rateLimit(`otp-phone:${phone}`, 3, 10 * 60_000);
  const byIp = rateLimit(`otp-ip:${ip}`, 10, 10 * 60_000);
  if (!byPhone.ok || !byIp.ok) {
    return { step: "phone", phone, error: "Too many codes requested. Please wait 10 minutes and try again." };
  }

  const code = String(randomInt(100000, 1000000));
  const store = await getStore();
  await store.saveOtp(phone, hashCode(phone, code), new Date(Date.now() + CODE_TTL_MS).toISOString());

  try {
    const sent = await sendLoginCode(phone, code);
    return { step: "code", phone, sentAt: Date.now(), devCode: sent.delivered ? undefined : sent.devCode };
  } catch (e) {
    if (e instanceof SmsNotConfiguredError) {
      return {
        step: "phone",
        phone,
        error: "Login by SMS isn't available yet. Please call us and we will update you on your application.",
      };
    }
    throw e;
  }
}

/** Step 2: check the code and start a member session. */
export async function verifyCode(prev: MemberLoginState, formData: FormData): Promise<MemberLoginState> {
  const phone = normalizeIndianPhone(String(formData.get("phone") ?? ""));
  const code = String(formData.get("code") ?? "").replace(/\D/g, "");
  if (!phone) return { step: "phone", error: "Please start again with your mobile number." };
  if (code.length !== 6) return { ...prev, step: "code", phone, error: "Enter the 6-digit code." };

  const store = await getStore();
  const otp = await store.getOtp(phone);
  if (!otp || new Date(otp.expiresAt).getTime() < Date.now()) {
    return { step: "phone", phone, error: "That code has expired. Please request a new one." };
  }
  if (otp.attempts >= MAX_ATTEMPTS) {
    await store.deleteOtp(phone);
    return { step: "phone", phone, error: "Too many wrong codes. Please request a new one." };
  }
  const expected = Buffer.from(otp.codeHash);
  const given = Buffer.from(hashCode(phone, code));
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    await store.bumpOtpAttempts(phone);
    return { ...prev, step: "code", phone, error: "That code isn't right. Please check and try again." };
  }

  await store.deleteOtp(phone);
  await createMemberSession(phone);
  return { step: "code", phone, ok: true }; // the client does a full page load to /account
}

/* ── Login by email ─────────────────────────────────────────────────────────
 * The member enters the email address from their application and gets the code by email.
 * The session is still tied to the application's mobile number (what the dashboard uses),
 * which is looked up on the server and never sent to the browser.
 */

export type EmailLoginState = {
  step: "email" | "code";
  email?: string;
  error?: string;
  /** Development only: the code, shown on screen when email isn't set up. */
  devCode?: string;
  sentAt?: number;
  ok?: boolean;
};

const emailSchema = z.email().max(254);

/** The mobile number of the newest application made with this email (membership first), or null. */
async function phoneForEmail(email: string): Promise<string | null> {
  const subs = await (await getStore()).listSubmissionsByEmail(email);
  const pick = (s?: Submission) => (s ? normalizeIndianPhone(String(s.payload.phone ?? "")) : null);
  return pick(subs.find((s) => s.kind === "membership")) ?? subs.map((s) => pick(s)).find(Boolean) ?? null;
}

/** Step 1: email a 6-digit code to the address, if it belongs to an application. */
export async function requestEmailCode(_prev: EmailLoginState, formData: FormData): Promise<EmailLoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!emailSchema.safeParse(email).success) return { step: "email", email, error: "Enter a valid email address." };

  const canEmail = emailConfigured();
  if (!canEmail && env.isProduction) {
    return { step: "email", email, error: "Login by email isn't available yet. Please call us and we will update you." };
  }

  const ip = clientIp(await headers());
  const byEmail = rateLimit(`otp-email:${email}`, 3, 10 * 60_000);
  const byIp = rateLimit(`otp-ip:${ip}`, 10, 10 * 60_000);
  if (!byEmail.ok || !byIp.ok) {
    return { step: "email", email, error: "Too many codes requested. Please wait 10 minutes and try again." };
  }

  const sentAt = Date.now();
  const phone = await phoneForEmail(email);
  // Same answer whether or not the address is on file, so nobody can use this to find out who applied.
  if (!phone) return { step: "code", email, sentAt };

  const code = String(randomInt(100000, 1000000));
  const store = await getStore();
  await store.saveOtp(phone, hashCode(phone, code), new Date(Date.now() + CODE_TTL_MS).toISOString());

  if (!canEmail) {
    console.info(`[email:dev] Login code for ${email.replace(/^(.).*@/, "$1***@")}: ${code}`);
    return { step: "code", email, sentAt, devCode: code };
  }
  try {
    await sendLoginCodeEmail({ to: email, code });
  } catch (e) {
    console.error("[login] email code failed:", e);
    await store.deleteOtp(phone);
    return { step: "email", email, error: "We couldn't send the email just now. Please try again in a few minutes." };
  }
  return { step: "code", email, sentAt };
}

/** Step 2: check the emailed code and start a member session. */
export async function verifyEmailCode(prev: EmailLoginState, formData: FormData): Promise<EmailLoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const code = String(formData.get("code") ?? "").replace(/\D/g, "");
  if (!emailSchema.safeParse(email).success) return { step: "email", error: "Please start again with your email address." };
  if (code.length !== 6) return { ...prev, step: "code", email, error: "Enter the 6-digit code." };

  const WRONG = "That code isn't right. Please check and try again.";
  const phone = await phoneForEmail(email);
  if (!phone) return { ...prev, step: "code", email, error: WRONG };

  const store = await getStore();
  const otp = await store.getOtp(phone);
  if (!otp || new Date(otp.expiresAt).getTime() < Date.now()) {
    return { step: "email", email, error: "That code has expired. Please request a new one." };
  }
  if (otp.attempts >= MAX_ATTEMPTS) {
    await store.deleteOtp(phone);
    return { step: "email", email, error: "Too many wrong codes. Please request a new one." };
  }
  const expected = Buffer.from(otp.codeHash);
  const given = Buffer.from(hashCode(phone, code));
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    await store.bumpOtpAttempts(phone);
    return { ...prev, step: "code", email, error: WRONG };
  }

  await store.deleteOtp(phone);
  await createMemberSession(phone);
  return { step: "code", email, ok: true };
}

export async function memberLogout() {
  await clearMemberSession();
}
