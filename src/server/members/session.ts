import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { env, sessionSecret } from "../config";

/**
 * Member session: a signed, HttpOnly cookie holding what the member proved they own:
 * a mobile number (SMS code) or an email address (emailed code). The dashboard shows
 * only submissions made with that same number or address. Signed with a "member:"
 * prefix so a staff cookie can never be replayed as a member cookie (or the reverse).
 */
const COOKIE = "my_yuvan_member_v2"; // v2: sessions hold the verified email or phone (older ones are void)
const MAX_AGE_SEC = 7 * 24 * 60 * 60; // 7 days

/** Exactly one of phone / email: the identity the member verified. */
export type MemberIdentity = { phone: string; email?: undefined } | { email: string; phone?: undefined };
type MemberSession = MemberIdentity & { exp: number };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sign = (value: string) => createHmac("sha256", sessionSecret()).update(`member:${value}`).digest("base64url");

export async function createMemberSession(identity: MemberIdentity) {
  const data: MemberSession = { ...identity, exp: Date.now() + MAX_AGE_SEC * 1000 };
  const value = Buffer.from(JSON.stringify(data)).toString("base64url");
  (await cookies()).set(COOKIE, `${value}.${sign(value)}`, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SEC,
  });
}

export async function readMemberSession(): Promise<MemberSession | null> {
  await connection(); // compares against the current time, so it must run per request
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [value, signature] = raw.split(".");
  if (!value || !signature) return null;
  const expected = Buffer.from(sign(value));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const data = JSON.parse(Buffer.from(value, "base64url").toString()) as MemberSession;
    if (!(data.exp > Date.now())) return null;
    if (typeof data.phone === "string" && /^[6-9]\d{9}$/.test(data.phone) && data.email === undefined) {
      return { phone: data.phone, exp: data.exp };
    }
    if (typeof data.email === "string" && EMAIL_RE.test(data.email) && data.phone === undefined) {
      return { email: data.email.toLowerCase(), exp: data.exp };
    }
    return null;
  } catch {
    return null;
  }
}

export async function clearMemberSession() {
  (await cookies()).delete(COOKIE);
}
