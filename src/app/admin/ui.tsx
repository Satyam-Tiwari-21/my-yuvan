import type { SubmissionStatus } from "@/server/db/types";
import { cn } from "@/lib/utils";

/** Small presentational helpers shared by the admin pages. */

export const statusLabel: Record<SubmissionStatus, string> = {
  new: "New",
  in_progress: "In progress",
  done: "Done",
  archived: "Archived",
};

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  const tone = {
    new: "bg-saffron-deep text-white",
    in_progress: "bg-saffron text-navy",
    done: "bg-navy-soft text-cream",
    archived: "bg-white text-ink-soft",
  }[status];
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase", tone)}>
      {statusLabel[status]}
    </span>
  );
}

/** Indian-time date, e.g. "23 Nov 2026, 3:07 pm". */
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

/** "partnerAgeMin" → "Partner age min" */
export const humanize = (key: string) =>
  key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .replace(/^./, (c) => c.toUpperCase());

export function formatValue(v: unknown): string {
  if (v === true) return "Yes";
  if (v === false) return "No";
  if (v === null || v === undefined || v === "") return "—";
  if (Array.isArray(v)) return v.length ? v.join(", ") : "—";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}
