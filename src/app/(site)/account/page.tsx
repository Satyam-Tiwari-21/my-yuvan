import { ArrowRight, Check, Clock, Lock, Mail, MapPin, Phone, PartyPopper, XCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { site } from "@/data/site";
import { cn, formatINR } from "@/lib/utils";
import { getDashboard, type Dashboard } from "@/server/members/dashboard";
import type { MembershipRecord } from "@/server/db/types";
import { membershipFeePaise } from "@/server/payments/membership";
import { onlinePaymentEnabled, paymentPageUrl } from "@/server/payments/razorpay";
import { MemberLogoutButton } from "./MemberLogoutButton";
import { PayFeeButton } from "./PayFeeButton";

export const metadata: Metadata = {
  title: "My account",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <AccountContent />
    </Suspense>
  );
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });
const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
const maskPhone = (p: string) => `+91 ******${p.slice(-4)}`;

async function AccountContent() {
  const d = await getDashboard();
  const firstName = d.name.split(" ")[0];
  return (
    <>
      <section className="bg-navy pt-16 pb-24 text-cream sm:pt-20">
        <Container className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-saffron">Your account</p>
            <h1 className="heading-display mt-2 text-3xl sm:text-5xl">{firstName ? `Namaste, ${firstName}` : "Welcome"}</h1>
            <p className="mt-3 text-sm text-cream/75">Logged in with {d.loginLabel}</p>
          </div>
          <MemberLogoutButton />
        </Container>
      </section>

      <Container className="-mt-12 grid gap-8 pb-20 lg:grid-cols-12">
        <div className="min-w-0 space-y-8 lg:col-span-8">
          <MembershipCard dashboard={d} />
          <Requests requests={d.requests} />
        </div>
        <aside className="min-w-0 space-y-6 lg:col-span-4">
          <Details dashboard={d} />
          <Help />
        </aside>
      </Container>
    </>
  );
}

/* ── Membership ─────────────────────────────────────────────────────────── */

function MembershipCard({ dashboard: d }: { dashboard: Dashboard }) {
  if (!d.application) {
    return (
      <section className="rounded-3xl bg-white p-6 shadow-lift sm:p-8" aria-labelledby="mem-h">
        <p className="eyebrow text-saffron-deep">Membership</p>
        <h2 id="mem-h" className="heading-display mt-1 text-2xl text-navy">
          No application yet
        </h2>
        <p className="mt-3 text-ink-soft">
          We could not find a membership application for this login. If you applied with a different email address,
          log in with that one.
        </p>
        <ButtonLink href="/join" className="mt-6">
          Apply for membership <ArrowRight className="size-4" aria-hidden />
        </ButtonLink>
      </section>
    );
  }

  const { membership: m, reference, submittedAt } = d.application;
  return (
    <section className="rounded-3xl bg-white p-6 shadow-lift sm:p-8" aria-labelledby="mem-h">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-saffron-deep">Membership</p>
          <h2 id="mem-h" className="heading-display mt-1 text-2xl text-navy">
            {m.stage === "approved" ? "You're a member" : m.stage === "declined" ? "Application update" : "Your application"}
          </h2>
        </div>
        <p className="text-right text-xs text-ink-soft">
          Reference <span className="font-mono font-semibold text-navy">{reference}</span>
          <br />
          Applied {fmtDate(submittedAt)}
        </p>
      </div>

      {m.stage === "declined" ? (
        <p className="mt-6 flex items-start gap-3 rounded-2xl bg-white px-5 py-4 text-ink">
          <XCircle className="mt-0.5 size-5 shrink-0 text-saffron-deep" aria-hidden />
          <span>
            Thank you for your interest in My Yuvan. We are unable to offer membership at this time. If you have
            questions, please call us on <strong>{site.contact.phone}</strong>.
          </span>
        </p>
      ) : (
        <Timeline membership={m} submittedAt={submittedAt} />
      )}

      {m.stage === "approved" && <MemberIdCard name={d.name} membership={m} />}
    </section>
  );
}

function Timeline({ membership: m, submittedAt }: { membership: MembershipRecord; submittedAt: string }) {
  // How many steps are complete, and whether step 2 (review call) is the one in progress.
  const doneCount = m.stage === "approved" ? 3 : 1;
  const reviewInProgress = m.stage === "applied" || m.stage === "review";
  const steps = [
    { title: "Application received", text: `Submitted on ${fmtDate(submittedAt)}.` },
    {
      title: "Review call",
      text:
        m.stage === "applied"
          ? "Our team will call you within 48 hours to talk about your application."
          : m.reviewAt
            ? `Booked for ${fmtDateTime(m.reviewAt)}.`
            : "Our team is arranging your review call.",
    },
    {
      title: "Welcome to your chapter",
      text: m.stage === "approved" ? `Welcome to the ${m.chapter ?? "My Yuvan"} chapter.` : "Once approved, we welcome you into your city chapter.",
    },
  ];
  return (
    <ol className="mt-8 space-y-0" aria-label="Application progress">
      {steps.map((s, i) => {
        const n = i + 1;
        const done = n <= doneCount;
        const isCurrent = reviewInProgress && n === 2;
        return (
          <li key={s.title} className="relative flex gap-4 pb-7 last:pb-0">
            {n < steps.length && (
              <span aria-hidden className={cn("absolute top-10 left-[19px] h-[calc(100%-2.5rem)] w-0.5", done ? "bg-navy-soft" : "bg-white")} />
            )}
            <span
              className={cn(
                "relative inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 font-display",
                done && "border-navy-soft bg-navy-soft text-cream",
                isCurrent && "border-saffron-deep bg-saffron-deep text-white",
                !done && !isCurrent && "border-white bg-white text-ink-soft",
              )}
            >
              {done ? <Check className="size-4" strokeWidth={3} aria-hidden /> : isCurrent ? <Clock className="size-4" aria-hidden /> : n}
            </span>
            <div className={cn("pt-1.5", !done && !isCurrent && "opacity-60")}>
              <h3 className="font-semibold text-navy">
                {s.title}
                {isCurrent && <span className="ml-2 rounded-full bg-saffron/25 px-2 py-0.5 text-xs font-semibold text-navy">Current step</span>}
              </h3>
              <p className="mt-0.5 text-sm text-ink-soft">{s.text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function MemberIdCard({ name, membership: m }: { name: string; membership: MembershipRecord }) {
  const today = new Date().toISOString().slice(0, 10);
  const expired = Boolean(m.validUntil && m.validUntil < today);
  const fee = { pending: "Payment pending", paid: "Paid", waived: "Waived" }[m.feeStatus];
  return (
    <div className="mt-8">
      <div className="relative overflow-hidden rounded-3xl bg-navy p-6 text-cream shadow-lift sm:p-8">
        <span aria-hidden className="absolute -top-16 -right-16 size-56 rounded-full border border-saffron/25" />
        <span aria-hidden className="absolute -bottom-20 -left-10 size-56 rounded-full border border-saffron/15" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-lg tracking-[0.25em] uppercase">My · Yuvan</p>
            <p className="text-[10px] tracking-[0.4em] text-cream/60 uppercase">Member card</p>
          </div>
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase",
              expired ? "bg-saffron-deep text-white" : "bg-saffron text-navy",
            )}
          >
            {expired ? "Renewal due" : "Active"}
          </span>
        </div>
        <p className="relative mt-8 font-display text-2xl tracking-wide uppercase sm:text-3xl">{name || "Member"}</p>
        <dl className="relative mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <CardField label="Member no." value={m.memberNumber ?? "—"} mono />
          <CardField label="Chapter" value={m.chapter ?? "—"} />
          <CardField label="Valid until" value={m.validUntil ? fmtDate(`${m.validUntil}T00:00:00`) : "—"} />
          <CardField label="Fee" value={fee} />
        </dl>
      </div>
      {m.feeStatus === "pending" && onlinePaymentEnabled() && (
        <PayFeeButton amountLabel={formatINR(membershipFeePaise() / 100)} viaPaymentPage={Boolean(paymentPageUrl())} />
      )}
      {m.feeStatus === "pending" && !onlinePaymentEnabled() && (
        <p className="mt-4 flex items-start gap-2 text-sm text-ink-soft">
          <PartyPopper className="mt-0.5 size-4 shrink-0 text-saffron-deep" aria-hidden />
          Our team will share how to pay your membership fee. Online payment is coming soon.
        </p>
      )}
    </div>
  );
}

function CardField({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-[10px] tracking-[0.2em] text-cream/60 uppercase">{label}</dt>
      <dd className={cn("mt-1 font-semibold text-saffron", mono && "font-mono")}>{value}</dd>
    </div>
  );
}

/* ── Other requests ─────────────────────────────────────────────────────── */

function Requests({ requests }: { requests: Dashboard["requests"] }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-soft sm:p-8" aria-labelledby="req-h">
      <h2 id="req-h" className="font-display text-xl tracking-wide text-navy uppercase">
        Your other requests
      </h2>
      {requests.length === 0 ? (
        <p className="mt-3 text-sm text-ink-soft">
          Event registrations, enquiries and other forms you send us with the same email address or number you logged in with will appear here.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-white">
          {requests.map((r) => (
            <li key={r.reference} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div>
                <p className="flex items-center gap-1.5 font-medium text-navy">
                  {r.sensitive && <Lock className="size-3.5 text-saffron-deep" aria-label="Confidential" />}
                  {r.label}
                </p>
                <p className="text-xs text-ink-soft">
                  <span className="font-mono">{r.reference}</span> · {fmtDate(r.submittedAt)}
                </p>
              </div>
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold",
                  r.status === "Completed" ? "bg-navy-soft text-cream" : r.status === "Closed" ? "bg-white text-ink-soft" : "bg-saffron/25 text-navy",
                )}
              >
                {r.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ── Side column ────────────────────────────────────────────────────────── */

function Details({ dashboard: d }: { dashboard: Dashboard }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-soft" aria-labelledby="det-h">
      <h2 id="det-h" className="font-display text-lg tracking-wide text-navy uppercase">
        Your details
      </h2>
      <ul className="mt-4 space-y-3 text-sm">
        {d.phone && (
          <li className="flex items-center gap-3">
            <Phone className="size-4 text-saffron-deep" aria-hidden /> {maskPhone(d.phone)}
          </li>
        )}
        {d.email && (
          <li className="flex items-center gap-3 break-all">
            <Mail className="size-4 shrink-0 text-saffron-deep" aria-hidden /> {d.email}
          </li>
        )}
        {d.city && (
          <li className="flex items-center gap-3">
            <MapPin className="size-4 text-saffron-deep" aria-hidden /> {d.city}
          </li>
        )}
      </ul>
      <p className="mt-4 text-xs text-ink-soft">
        Need to change something, or want your data deleted? Contact us and we will update it.
      </p>
    </section>
  );
}

function Help() {
  return (
    <section className="rounded-3xl bg-white p-6" aria-labelledby="help-h">
      <h2 id="help-h" className="font-display text-lg tracking-wide text-navy uppercase">
        Need help?
      </h2>
      <p className="mt-3 text-sm text-ink-soft">
        Call <strong className="text-navy">{site.contact.phone}</strong> or email{" "}
        <strong className="break-all text-navy">{site.contact.email}</strong>.
      </p>
      <div className="mt-5 flex flex-col gap-2 text-sm">
        <Link href="/events" className="font-semibold text-saffron-deep hover:underline">
          Upcoming signature events →
        </Link>
        <Link href="/verticals" className="font-semibold text-saffron-deep hover:underline">
          Explore all verticals →
        </Link>
      </div>
    </section>
  );
}

function AccountSkeleton() {
  return (
    <section aria-busy="true" aria-label="Loading your account">
      <div className="bg-navy pt-16 pb-24 sm:pt-20">
        <Container>
          <span className="block h-8 w-40 animate-pulse rounded-full bg-cream/10" />
          <span className="mt-4 block h-12 w-72 animate-pulse rounded-full bg-cream/10" />
        </Container>
      </div>
      <Container className="-mt-12 pb-20">
        <div className="h-72 animate-pulse rounded-3xl bg-white shadow-soft" />
      </Container>
    </section>
  );
}
