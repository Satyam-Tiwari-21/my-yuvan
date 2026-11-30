import "server-only";
import { formDef, summarize, type FormKind } from "@/lib/forms";
import type { Submission } from "./db/types";

/**
 * Team notifications for new submissions.
 *
 * Today: logs a one-line alert on the server (no personal details for sensitive forms).
 * Next slice: send an email (e.g. Resend) and/or WhatsApp message to the role's
 * inbox. Add the provider here; nothing else needs to change.
 */
export async function notifyTeam(sub: Submission) {
  const def = formDef(sub.kind as FormKind);
  const who = sub.sensitive ? "(sensitive: open the admin dashboard)" : summarize(sub.payload).name;
  console.info(`[notify:${def.role}] New ${def.label} ${sub.reference} from ${who}`);
}
