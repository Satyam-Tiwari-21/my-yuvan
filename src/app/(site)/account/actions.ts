"use server";

import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { normalizeIndianPhone } from "@/lib/validation";
import { sessionSecret } from "@/server/config";
import { getStore } from "@/server/db";
import { clearMemberSession, createMemberSession } from "@/server/members/session";
import { SmsNotConfiguredError, sendLoginCode } from "@/server/members/sms";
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

export async function memberLogout() {
  await clearMemberSession();
}
