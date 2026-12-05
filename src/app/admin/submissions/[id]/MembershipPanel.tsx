import { chapters } from "@/data/chapters";
import { formatINR } from "@/lib/utils";
import { feeStatuses, membershipStages, type MembershipRecord, type PaymentRecord } from "@/server/db/types";
import { saveMembership } from "../../actions";

const stageText = {
  applied: "Applied (waiting for review call)",
  review: "Review call booked",
  approved: "Approved: active member",
  declined: "Declined",
} as const;
const feeText = { pending: "Pending", paid: "Paid", waived: "Waived" } as const;

/** Convert a stored ISO time to the value a datetime-local input expects, in Indian time. */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() + 5.5 * 60 * 60 * 1000); // shift to IST
  return d.toISOString().slice(0, 16);
}

/** Admin controls for a membership application: what the member sees on their dashboard. */
export function MembershipPanel({
  id,
  membership,
  payments = [],
}: {
  id: string;
  membership: MembershipRecord | null;
  payments?: PaymentRecord[];
}) {
  const m = membership;
  const paid = payments.filter((p) => p.status === "paid");
  const field = "block w-full rounded-xl border border-navy/20 bg-white px-3 py-2 text-sm";
  return (
    <section className="rounded-3xl bg-white p-6 shadow-soft" aria-labelledby="membership-h">
      <h2 id="membership-h" className="font-display text-lg tracking-wide text-navy uppercase">
        Membership
      </h2>
      <p className="mt-1 text-xs text-ink-soft">The applicant sees these updates on their member dashboard.</p>
      {m?.memberNumber && (
        <p className="mt-3 rounded-2xl bg-cream px-3 py-2 text-sm">
          Member no. <strong className="font-mono text-navy">{m.memberNumber}</strong>
        </p>
      )}
      {paid.map((p) => (
        <p key={p.orderId} className="mt-3 rounded-2xl bg-cream px-3 py-2 text-sm">
          <strong className="text-navy">Paid online {formatINR(p.amount / 100)}</strong>
          {p.method ? ` by ${p.method}` : ""}
          {p.paidAt ? ` on ${new Date(p.paidAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" })}` : ""}
          <br />
          <span className="font-mono text-xs text-ink-soft">{p.paymentId}</span>
        </p>
      ))}
      {/* Re-mount after each save so the fields show the saved values (React resets forms after an action). */}
      <form key={m?.updatedAt ?? "new"} action={saveMembership} className="mt-4 space-y-3">
        <input type="hidden" name="id" value={id} />
        <label className="block space-y-1 text-sm">
          <span className="font-semibold text-navy">Stage</span>
          <select name="stage" defaultValue={m?.stage ?? "applied"} className={field}>
            {membershipStages.map((s) => (
              <option key={s} value={s}>
                {stageText[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-semibold text-navy">Review call (Indian time)</span>
          <input type="datetime-local" name="reviewAt" defaultValue={toLocalInput(m?.reviewAt ?? null)} className={field} />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-semibold text-navy">Chapter</span>
          <input name="chapter" list="chapter-options" defaultValue={m?.chapter ?? ""} placeholder="e.g. Indore" className={field} />
          <datalist id="chapter-options">
            {chapters.map((c) => (
              <option key={c.city} value={c.city} />
            ))}
          </datalist>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1 text-sm">
            <span className="font-semibold text-navy">Valid until</span>
            <input type="date" name="validUntil" defaultValue={m?.validUntil ?? ""} className={field} />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-semibold text-navy">Fee</span>
            <select name="feeStatus" defaultValue={m?.feeStatus ?? "pending"} className={field}>
              {feeStatuses.map((f) => (
                <option key={f} value={f}>
                  {feeText[f]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="text-xs text-ink-soft">Approving assigns the next member number and, if left empty, a one-year validity.</p>
        <button type="submit" className="rounded-full bg-navy px-4 py-2 text-sm font-semibold text-cream hover:bg-navy-soft">
          Save membership
        </button>
      </form>
    </section>
  );
}
