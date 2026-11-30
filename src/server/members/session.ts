import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { env, sessionSecret } from "../config";

/**
 * Member session: a signed, HttpOnly cookie holding the member's verified mobile
 * number. Signed with a "member:" prefix so a staff cookie can never be replayed
 * as a member cookie (or the reverse).
 */
const COOKIE = "my_yuvan_member";
const MAX_AGE_SEC = 7 * 24 * 60 * 60; // 7 days

type MemberSession = { phone: string; exp: number };

const sign = (value: string) => createHmac("sha256", sessionSecret()).update(`member:${value}`).digest("base64url");

export async function createMemberSession(phone: string) {
  const data: MemberSession = { phone, exp: Date.now() + MAX_AGE_SEC * 1000 };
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
    return data.exp > Date.now() && /^[6-9]\d{9}$/.test(data.phone) ? data : null;
  } catch {
    return null;
  }
}

export async function clearMemberSession() {
  (await cookies()).delete(COOKIE);
}
