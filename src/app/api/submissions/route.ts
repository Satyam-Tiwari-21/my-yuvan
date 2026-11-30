import { randomInt } from "node:crypto";
import { after } from "next/server";
import { CONSENT_VERSION, formDef, isFormKind } from "@/lib/forms";
import { getStore } from "@/server/db";
import { notifyTeam } from "@/server/notify";
import { clientIp, rateLimit } from "@/server/rateLimit";
import { verifyTurnstile } from "@/server/turnstile";

/**
 * POST /api/submissions  { kind, data }
 * The single entry point for every form on the website.
 */

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O/1/I to avoid misreading
const makeReference = (prefix: string) =>
  `${prefix}-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

const json = (body: unknown, status = 200) => Response.json(body, { status });

export async function POST(request: Request) {
  // 10 submissions per 10 minutes per IP.
  const ip = clientIp(request.headers);
  const limited = rateLimit(`submit:${ip}`, 10, 10 * 60_000);
  if (!limited.ok) {
    return json({ ok: false, error: "Too many submissions. Please wait a few minutes and try again." }, 429);
  }

  const body = (await request.json().catch(() => null)) as
    | { kind?: unknown; data?: unknown; turnstileToken?: unknown }
    | null;
  if (!body || typeof body.kind !== "string" || !isFormKind(body.kind)) {
    return json({ ok: false, error: "Unknown form." }, 400);
  }
  if (!(await verifyTurnstile(body.turnstileToken, ip))) {
    return json({ ok: false, error: "We couldn't confirm you're not a robot. Please try again." }, 400);
  }

  const def = formDef(body.kind);
  const parsed = def.schema.safeParse(body.data);
  if (!parsed.success) {
    return json({ ok: false, error: "Some details look incorrect. Please check the form and try again." }, 400);
  }

  try {
    const store = await getStore();
    const payload = parsed.data as Record<string, unknown>;
    let sub;
    for (let attempt = 0; attempt < 3 && !sub; attempt++) {
      try {
        sub = await store.createSubmission({
          reference: makeReference(def.prefix),
          kind: body.kind,
          payload,
          sensitive: def.sensitive ?? false,
          consentVersion: CONSENT_VERSION,
        });
      } catch (e) {
        if (attempt === 2 || !String(e).toLowerCase().includes("unique")) throw e; // retry only on reference clash
      }
    }
    if (!sub) throw new Error("Could not store submission");
    // Alert the team after the response is sent, so the person never waits on email.
    const saved = sub;
    after(() => notifyTeam(saved).catch((e) => console.error("[notify] failed", e)));
    return json({ ok: true, reference: sub.reference });
  } catch (e) {
    console.error("[submissions] store failed", e);
    return json({ ok: false, error: "We could not save your details right now. Please try again shortly." }, 500);
  }
}
