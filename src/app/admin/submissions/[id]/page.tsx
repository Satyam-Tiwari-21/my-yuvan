import { ArrowLeft, Lock, Mail, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formDef, summarize, type FormKind } from "@/lib/forms";
import { cn } from "@/lib/utils";
import { getSubmissionForStaff, requireStaff } from "@/server/auth/dal";
import { getStore } from "@/server/db";
import { driveAccessLink } from "@/server/driveAccess";
import { emailConfigured } from "@/server/notify";
import { submissionStatuses } from "@/server/db/types";
import { addNote, setStatus } from "../../actions";
import { DRIVE_LINK_SENT_NOTE } from "../../constants";
import { StatusBadge, formatDate, formatValue, humanize, statusLabel } from "../../ui";
import { DeletePanel } from "./DeletePanel";
import { DriveAccessPanel } from "./DriveAccessPanel";
import { MembershipPanel } from "./MembershipPanel";

export const metadata: Metadata = { title: "Submission" };

export default function SubmissionPage({ params }: PageProps<"/admin/submissions/[id]">) {
  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-saffron-deep">
        <ArrowLeft className="size-4" aria-hidden /> Back to inbox
      </Link>
      <Suspense fallback={<p className="mt-6 text-ink-soft">Loading…</p>}>
        <Detail params={params} />
      </Suspense>
    </main>
  );
}

async function Detail({ params }: { params: PageProps<"/admin/submissions/[id]">["params"] }) {
  const staff = await requireStaff();
  const { id } = await params;
  const sub = await getSubmissionForStaff(staff, id);
  if (!sub) notFound();
  const store = await getStore();
  const [notes, membership, payments] = await Promise.all([
    store.listNotes(sub.id),
    sub.kind === "membership" ? store.getMembership(sub.id) : Promise.resolve(null),
    sub.kind === "membership" ? store.listPayments(sub.id) : Promise.resolve([]),
  ]);
  const def = formDef(sub.kind as FormKind);
  const s = summarize(sub.payload);
  const waNumber = s.phone ? `91${s.phone}` : "";

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
      <article className="min-w-0 rounded-3xl bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-ink-soft uppercase">{def.label}</p>
            <h1 className="heading-display mt-1 text-2xl text-navy">{s.name}</h1>
            <p className="mt-1 text-sm text-ink-soft">
              {sub.reference} · received {formatDate(sub.createdAt)}
            </p>
          </div>
          <StatusBadge status={sub.status} />
        </div>

        {sub.sensitive && (
          <p className="mt-6 flex items-start gap-2 rounded-2xl bg-saffron-deep/10 px-4 py-3 text-sm text-saffron-deep">
            <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
            Confidential. Visible only to the {def.role} role and administrators. Do not copy or forward these details.
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          {s.phone && (
            <ContactButton href={`tel:+${waNumber}`} icon={Phone} label={`Call ${s.phone}`} />
          )}
          {s.phone && <ContactButton href={`https://wa.me/${waNumber}`} icon={MessageCircle} label="WhatsApp" external />}
          {s.email && <ContactButton href={`mailto:${s.email}`} icon={Mail} label={s.email} />}
        </div>

        <dl className="mt-8 divide-y divide-white">
          {Object.entries(sub.payload).map(([k, v]) => (
            <div key={k} className="grid gap-1 py-3 sm:grid-cols-[200px_1fr] sm:gap-4">
              <dt className="text-sm font-semibold text-navy">{humanize(k)}</dt>
              <dd className="text-sm whitespace-pre-line text-ink">{formatValue(v)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-xs text-ink-soft">Consent given under privacy notice version {sub.consentVersion}.</p>
      </article>

      <aside className="space-y-6">
        {sub.kind === "membership" && <MembershipPanel id={sub.id} membership={membership} payments={payments} />}
        {sub.kind === "drive-access" && (
          <DriveAccessPanel
            id={sub.id}
            email={s.email}
            status={sub.status}
            sent={notes.some((n) => n.body.startsWith(DRIVE_LINK_SENT_NOTE))}
            link={driveAccessLink()}
            emailReady={emailConfigured()}
          />
        )}

        <section className="rounded-3xl bg-white p-6 shadow-soft" aria-labelledby="status-h">
          <h2 id="status-h" className="font-display text-lg tracking-wide text-navy uppercase">
            Status
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {submissionStatuses.map((st) => (
              <form key={st} action={setStatus}>
                <input type="hidden" name="id" value={sub.id} />
                <input type="hidden" name="status" value={st} />
                <button
                  type="submit"
                  aria-pressed={sub.status === st}
                  className={cn(
                    "w-full rounded-full border-2 px-3 py-2 text-sm font-medium",
                    sub.status === st
                      ? "border-saffron-deep bg-saffron-deep text-white"
                      : "border-navy/20 text-navy hover:border-saffron-deep",
                  )}
                >
                  {statusLabel[st]}
                </button>
              </form>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-soft" aria-labelledby="notes-h">
          <h2 id="notes-h" className="font-display text-lg tracking-wide text-navy uppercase">
            Internal notes
          </h2>
          {notes.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">No notes yet.</p>
          ) : (
            <ol className="mt-4 space-y-3">
              {notes.map((n) => (
                <li key={n.id} className="rounded-2xl bg-cream px-4 py-3 text-sm">
                  <p className="whitespace-pre-line text-ink">{n.body}</p>
                  <p className="mt-1 text-xs text-ink-soft">
                    {n.author} · {formatDate(n.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          )}
          <form action={addNote} className="mt-4 space-y-2">
            <input type="hidden" name="id" value={sub.id} />
            <label htmlFor="note" className="sr-only">
              Add a note
            </label>
            <textarea
              id="note"
              name="note"
              rows={3}
              maxLength={2000}
              required
              placeholder="e.g. Called on 24 Nov, review call booked"
              className="block w-full rounded-xl border border-navy/20 px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-full bg-navy px-4 py-2 text-sm font-semibold text-cream hover:bg-navy-soft">
              Add note
            </button>
          </form>
        </section>

        {staff.roles.includes("admin") && (
          <section className="rounded-3xl border border-saffron-deep/20 bg-white p-6 shadow-soft" aria-labelledby="danger-h">
            <h2 id="danger-h" className="font-display text-lg tracking-wide text-saffron-deep uppercase">
              Delete
            </h2>
            <p className="mt-2 mb-4 text-sm text-ink-soft">
              Use when someone asks for their data to be deleted, or for test and duplicate entries.
            </p>
            <DeletePanel id={sub.id} reference={sub.reference} />
          </section>
        )}
      </aside>
    </div>
  );
}

function ContactButton({
  href,
  icon: Icon,
  label,
  external,
}: {
  href: string;
  icon: typeof Phone;
  label: string;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center gap-2 rounded-full border border-navy/20 px-4 py-2 text-sm text-navy hover:border-saffron-deep hover:text-saffron-deep"
    >
      <Icon className="size-4" aria-hidden /> {label}
    </a>
  );
}
