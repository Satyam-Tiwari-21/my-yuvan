import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { env, sessionSecret } from "../config";

/**
 * Staff session: a signed (HMAC-SHA256), HttpOnly cookie holding the staff id
 * and an expiry. No session data is readable or forgeable by the browser.
 */
const COOKIE = "my_yuvan_staff";
const MAX_AGE_SEC = 8 * 60 * 60; // 8 hours

type SessionData = { sid: string; exp: number };

const sign = (value: string) => createHmac("sha256", sessionSecret()).update(value).digest("base64url");

export async function createSession(staffId: string) {
  const data: SessionData = { sid: staffId, exp: Date.now() + MAX_AGE_SEC * 1000 };
  const value = Buffer.from(JSON.stringify(data)).toString("base64url");
  (await cookies()).set(COOKIE, `${value}.${sign(value)}`, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SEC,
  });
}

export async function readSession(): Promise<SessionData | null> {
  // Session checks compare against the current time, so they must run per request.
  await connection();
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [value, signature] = raw.split(".");
  if (!value || !signature) return null;
  const expected = Buffer.from(sign(value));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const data = JSON.parse(Buffer.from(value, "base64url").toString()) as SessionData;
    return data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}
