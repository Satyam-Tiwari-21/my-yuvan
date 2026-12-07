"use client";

import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useActionState } from "react";
import type { SubmissionStatus } from "@/server/db/types";
import { approveDriveAccess, declineDriveAccess, type DriveAccessState } from "../../actions";

/** Admin controls for a Google Drive access request: verify, then email the link. */
export function DriveAccessPanel({
  id,
  email,
  status,
  sent,
  link,
  emailReady,
}: {
  id: string;
  email: string;
  status: SubmissionStatus;
  /** A link has been emailed at least once. */
  sent: boolean;
  /** The one link that is emailed (DRIVE_ACCESS_URL), or null if not set up. */
  link: string | null;
  emailReady: boolean;
}) {
  const [state, action, pending] = useActionState<DriveAccessState, FormData>(approveDriveAccess, {});

  return (
    <section className="rounded-3xl bg-white p-6 shadow-soft" aria-labelledby="drive-h">
      <h2 id="drive-h" className="font-display text-lg tracking-wide text-navy uppercase">
        Google Drive access
      </h2>
      <p className="mt-1 text-xs text-ink-soft">
        Check the person&apos;s details (call them if needed). Approving emails the link to <strong>{email}</strong>.
      </p>

      {sent && (
        <p role="status" className="mt-3 flex items-start gap-2 rounded-2xl bg-cream px-3 py-2 text-sm text-navy">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-saffron-deep" aria-hidden />
          Link sent. See the notes for when and by whom.
        </p>
      )}
      {status === "archived" && !sent && (
        <p className="mt-3 rounded-2xl bg-cream px-3 py-2 text-sm text-ink-soft">Declined. No link was sent.</p>
      )}
      {!emailReady && (
        <p className="mt-3 rounded-2xl bg-saffron-deep/10 px-3 py-2 text-sm text-saffron-deep">
          Email sending is not set up yet (Resend keys), so links cannot be sent from here.
        </p>
      )}

      <form action={action} className="mt-4 space-y-3">
        <input type="hidden" name="id" value={id} />
        <div className="space-y-1 text-sm">
          <p className="font-semibold text-navy">Link that will be sent</p>
          {link ? (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="block truncate rounded-xl bg-cream px-3 py-2 text-navy underline hover:text-saffron-deep"
            >
              {link}
            </a>
          ) : (
            <p className="rounded-xl bg-saffron-deep/10 px-3 py-2 text-saffron-deep">
              Not set up. Add DRIVE_ACCESS_URL to the site settings.
            </p>
          )}
        </div>
        {state.error && (
          <p role="alert" className="text-sm text-saffron-deep">
            {state.error}
          </p>
        )}
        {state.sent && !pending && (
          <p role="status" className="text-sm text-navy">
            Sent to {state.sent}.
          </p>
        )}
        <button
          type="submit"
          disabled={pending || !emailReady || !link}
          className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-sm font-semibold text-cream hover:bg-navy-soft disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
          {sent ? "Send link again" : "Verify & email link"}
        </button>
      </form>

      {!sent && status !== "archived" && (
        <form action={declineDriveAccess} className="mt-3">
          <input type="hidden" name="id" value={id} />
          <button type="submit" className="text-sm text-ink-soft underline hover:text-saffron-deep">
            Decline (no email is sent)
          </button>
        </form>
      )}
    </section>
  );
}
