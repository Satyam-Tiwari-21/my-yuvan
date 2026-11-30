import { Lock, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { formDef, kindsForRoles, summarize, type FormKind } from "@/lib/forms";
import { cn } from "@/lib/utils";
import { requireStaff } from "@/server/auth/dal";
import { getStore } from "@/server/db";
import { submissionStatuses, type SubmissionStatus } from "@/server/db/types";
import { StatusBadge, formatDate, statusLabel } from "./ui";

export const metadata: Metadata = { title: "Inbox" };

export default function AdminInboxPage({ searchParams }: PageProps<"/admin">) {
  return (
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
      <Suspense fallback={<p className="text-ink-soft">Loading inbox…</p>}>
        <Inbox searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function Inbox({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const staff = await requireStaff();
  const sp = await searchParams;
  const allowed = kindsForRoles(staff.roles);
  const kindParam = one(sp.kind);
  const kind = (allowed as string[]).includes(kindParam) ? (kindParam as FormKind) : null;
  const statusParam = one(sp.status);
  const status = (submissionStatuses as readonly string[]).includes(statusParam) ? (statusParam as SubmissionStatus) : undefined;
  const q = one(sp.q).trim().slice(0, 80);
  const deletedRef = /^[A-Z]{2}-[A-Z0-9]{6}$/.test(one(sp.deleted)) ? one(sp.deleted) : null;

  const store = await getStore();
  const [rows, counts] = await Promise.all([
    store.listSubmissions({ kinds: kind ? [kind] : allowed, status, search: q || undefined }),
    store.countByKind(allowed),
  ]);
  const totalNew = Object.values(counts).reduce((n, c) => n + c.fresh, 0);

  const href = (next: Record<string, string | null>) => {
    const p = new URLSearchParams();
    const merged = { kind: kind ?? "", status: status ?? "", q, ...next };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/admin?${s}` : "/admin";
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <aside aria-label="Forms">
        <h1 className="heading-display text-2xl text-teal-deep">Inbox</h1>
        <p className="mt-1 text-sm text-ink-soft">
          {totalNew} new across {allowed.length} form{allowed.length === 1 ? "" : "s"}
        </p>
        <nav className="mt-6 space-y-1 text-sm">
          <KindLink href={href({ kind: null })} active={!kind} label="All forms" count={totalNew} />
          {allowed.map((k) => (
            <KindLink
              key={k}
              href={href({ kind: k })}
              active={kind === k}
              label={formDef(k).label}
              count={counts[k]?.fresh ?? 0}
              sensitive={formDef(k).sensitive}
            />
          ))}
        </nav>
      </aside>

      <section aria-label="Submissions" className="min-w-0">
        {deletedRef && (
          <p role="status" className="mb-5 rounded-2xl bg-teal/10 px-4 py-3 text-sm text-teal-deep">
            <strong className="font-mono">{deletedRef}</strong> was permanently deleted. Only a record of the deletion
            (no personal data) was kept.
          </p>
        )}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
            {[undefined, ...submissionStatuses].map((s) => (
              <Link
                key={s ?? "open"}
                href={href({ status: s ?? null })}
                aria-current={status === s ? "page" : undefined}
                className={cn(
                  "rounded-full border-2 px-4 py-1.5 text-sm font-medium",
                  status === s
                    ? "border-coral-strong bg-coral-strong text-white"
                    : "border-teal-deep/20 text-teal-deep hover:border-coral-strong",
                )}
              >
                {s ? statusLabel[s] : "All open"}
              </Link>
            ))}
          </div>
          <form action="/admin" className="relative w-full lg:w-72">
            {kind && <input type="hidden" name="kind" value={kind} />}
            {status && <input type="hidden" name="status" value={status} />}
            <label htmlFor="q" className="sr-only">
              Search submissions
            </label>
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft" />
            <input
              id="q"
              name="q"
              defaultValue={q}
              placeholder="Search name, phone, reference…"
              className="w-full rounded-full border border-teal-deep/20 bg-white py-2.5 pr-4 pl-10 text-sm"
            />
          </form>
        </div>

        {rows.length === 0 ? (
          <div className="mt-8 rounded-3xl bg-white p-10 text-center shadow-soft">
            <p className="font-display text-lg tracking-wide text-teal-deep uppercase">Nothing here</p>
            <p className="mt-2 text-sm text-ink-soft">No submissions match this view yet.</p>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-3xl bg-white shadow-soft">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-beige text-xs tracking-wider text-ink-soft uppercase">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Received</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Form</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Name</th>
                  <th scope="col" className="px-5 py-3 font-semibold">City</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Reference</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const s = summarize(r.payload);
                  return (
                    <tr key={r.id} className="border-b border-beige/70 last:border-0 hover:bg-cream/60">
                      <td className="px-5 py-3.5 whitespace-nowrap text-ink-soft">{formatDate(r.createdAt)}</td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1.5">
                          {r.sensitive && <Lock className="size-3.5 text-coral-strong" aria-label="Sensitive" />}
                          {formDef(r.kind as FormKind).label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-teal-deep">
                        <Link href={`/admin/submissions/${r.id}`} className="hover:text-coral-strong hover:underline">
                          {s.name}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-ink-soft">{s.city || "—"}</td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-ink-soft">{r.reference}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {rows.length >= 200 && <p className="mt-3 text-xs text-ink-soft">Showing the latest 200. Use search or filters to narrow down.</p>}
      </section>
    </div>
  );
}

function KindLink({
  href,
  active,
  label,
  count,
  sensitive,
}: {
  href: string;
  active: boolean;
  label: string;
  count: number;
  sensitive?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center justify-between gap-2 rounded-xl px-3 py-2",
        active ? "bg-teal-deep text-cream" : "text-teal-deep hover:bg-white",
      )}
    >
      <span className="inline-flex items-center gap-1.5">
        {sensitive && <Lock className={cn("size-3.5", active ? "text-saffron" : "text-coral-strong")} aria-label="Sensitive" />}
        {label}
      </span>
      {count > 0 && (
        <span className={cn("rounded-full px-2 text-xs font-semibold", active ? "bg-saffron text-teal-deep" : "bg-coral-strong text-white")}>
          {count}
        </span>
      )}
    </Link>
  );
}
