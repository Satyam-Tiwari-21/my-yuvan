import { ArrowRight, CalendarDays, CircleCheck, Handshake, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { site } from "@/data/site";
import { formatINR } from "@/lib/utils";
import { getStore } from "@/server/db";
import { getDashboard } from "@/server/members/dashboard";
import { readMemberSession } from "@/server/members/session";
import { PrintReceiptButton } from "./PrintReceiptButton";

export const metadata: Metadata = {
  title: "Payment successful",
  robots: { index: false, follow: false },
};

/**
 * Where members land after paying the membership fee.
 * - Razorpay Checkout on our site sends them to /account/payment-success?order=order_…, once the
 *   payment is verified and recorded: the member who owns that order sees a full receipt.
 * - The hosted Razorpay Payment Page redirects here after payment (set in its Page Settings). We
 *   can't tell whose payment that was, so everyone else sees a thank-you that says our team will
 *   match the payment to their membership. It shows no personal data.
 */
export default function PaymentSuccessPage({ searchParams }: PageProps<"/account/payment-success">) {
  return (
    <Suspense fallback={<SuccessSkeleton />}>
      <SuccessContent searchParams={searchParams} />
    </Suspense>
  );
}

const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
const fmtDate = (isoDay: string) =>
  new Date(`${isoDay}T00:00:00`).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
const methodLabel = (m: string | null) =>
  m ? ({ upi: "UPI", card: "Card", netbanking: "Net banking", wallet: "Wallet", emi: "EMI" }[m] ?? m) : "Online";

async function SuccessContent({ searchParams }: { searchParams: PageProps<"/account/payment-success">["searchParams"] }) {
  const order = (await searchParams).order;
  const orderId = typeof order === "string" ? order : "";

  const signedIn = Boolean(await readMemberSession()); // checked first: getDashboard would redirect
  if (!signedIn || !orderId) return <PaymentReceived signedIn={signedIn} />;

  const d = await getDashboard();
  const app = d.application;
  const rec = await (await getStore()).getPayment(orderId);
  // Only this member's own, paid membership order has a receipt here.
  if (!app || !rec || rec.submissionId !== app.membership.submissionId || rec.status !== "paid") {
    return <PaymentReceived signedIn />;
  }

  const m = app.membership;
  const firstName = d.name.split(" ")[0];
  const { joiningFee, annualFee } = site.membership;

  return (
    <>
      <section className="bg-navy pt-16 pb-28 text-cream sm:pt-20 print:bg-white print:pb-6 print:text-navy">
        <Container className="text-center">
          <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-saffron text-navy shadow-lift">
            <CircleCheck className="size-9" strokeWidth={2.25} aria-hidden />
          </span>
          <p className="eyebrow mt-6 text-saffron print:text-saffron-deep">Payment successful</p>
          <h1 className="heading-display mt-2 text-3xl sm:text-5xl">
            {firstName ? `Thank you, ${firstName}!` : "Thank you!"}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-cream/80 print:text-ink-soft">
            We have received your membership fee of <strong className="text-cream print:text-navy">{formatINR(rec.amount / 100)}</strong>.
            Welcome to {m.chapter ? `the ${m.chapter} chapter of ` : ""}My Yuvan.
          </p>
        </Container>
      </section>

      <Container className="-mt-16 grid gap-8 pb-20 lg:grid-cols-12 print:mt-0">
        <section className="min-w-0 rounded-3xl bg-white p-6 shadow-lift sm:p-8 lg:col-span-7" aria-labelledby="receipt-h">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow text-saffron-deep">Receipt</p>
              <h2 id="receipt-h" className="heading-display mt-1 text-2xl text-navy">
                Membership fee
              </h2>
            </div>
            <span className="rounded-full bg-navy-soft px-3 py-1 text-xs font-semibold tracking-wide text-cream uppercase">
              Paid
            </span>
          </div>

          <table className="mt-6 w-full text-sm">
            <caption className="sr-only">What you paid for</caption>
            <tbody className="text-ink-soft">
              <tr className="border-b border-navy/10">
                <th scope="row" className="py-2.5 text-left font-normal">Joining fee (one time)</th>
                <td className="py-2.5 text-right">{formatINR(joiningFee)}</td>
              </tr>
              <tr className="border-b border-navy/10">
                <th scope="row" className="py-2.5 text-left font-normal">Annual fee (first year)</th>
                <td className="py-2.5 text-right">{formatINR(annualFee)}</td>
              </tr>
              <tr>
                <th scope="row" className="pt-3 text-left font-semibold text-navy">Total paid</th>
                <td className="pt-3 text-right font-display text-xl font-bold text-navy">{formatINR(rec.amount / 100)}</td>
              </tr>
            </tbody>
          </table>

          <dl className="mt-8 grid gap-x-6 gap-y-4 rounded-2xl bg-cream/60 p-5 text-sm sm:grid-cols-2">
            <Field label="Paid on" value={rec.paidAt ? fmtDateTime(rec.paidAt) : "—"} />
            <Field label="Payment method" value={methodLabel(rec.method)} />
            <Field label="Payment ID" value={rec.paymentId ?? "—"} mono />
            <Field label="Order ID" value={rec.orderId} mono />
            <Field label="Application reference" value={app.reference} mono />
            <Field label="Paid by" value={d.name || "—"} />
            {m.memberNumber && <Field label="Member no." value={m.memberNumber} mono />}
            {m.validUntil && <Field label="Membership valid until" value={fmtDate(m.validUntil)} />}
          </dl>

          <p className="mt-6 text-xs leading-relaxed text-ink-soft">
            Paid to {site.legalName}, {site.contact.city}, through Razorpay. Keep the payment ID for your records; you
            will need it if you ever contact us about this payment. If you change your mind, you can cancel within 7
            days under our{" "}
            <Link href="/refunds" className="font-semibold text-saffron-deep underline">
              refund and cancellation policy
            </Link>
            .
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row print:hidden">
            <ButtonLink href="/account" variant="navy" size="sm" className="flex-1">
              Go to my account <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <PrintReceiptButton />
          </div>
        </section>

        <aside className="min-w-0 space-y-6 lg:col-span-5 print:hidden">
          <section className="rounded-3xl bg-white p-6 shadow-soft sm:p-8" aria-labelledby="next-h">
            <h2 id="next-h" className="font-display text-lg tracking-wide text-navy uppercase">
              What happens next
            </h2>
            <ul className="mt-5 space-y-5">
              <NextStep icon={Users} title="Meet your chapter">
                Our team will call you to welcome you and share the date of your next chapter meet-up.
              </NextStep>
              <NextStep icon={CalendarDays} title="Join events">
                You now get priority access to our signature events and programmes.{" "}
                <Link href="/events" className="font-semibold text-saffron-deep hover:underline">
                  See upcoming events
                </Link>
              </NextStep>
              <NextStep icon={Handshake} title="Grow with the network">
                Ask for business referrals, mentoring and introductions across all our verticals.{" "}
                <Link href="/verticals" className="font-semibold text-saffron-deep hover:underline">
                  Explore verticals
                </Link>
              </NextStep>
            </ul>
          </section>

          <section className="rounded-3xl bg-white p-6" aria-labelledby="help-h">
            <h2 id="help-h" className="font-display text-lg tracking-wide text-navy uppercase">
              Questions about your payment?
            </h2>
            <p className="mt-3 text-sm text-ink-soft">
              Call <strong className="text-navy">{site.contact.phone}</strong> or email{" "}
              <strong className="break-all text-navy">{site.contact.email}</strong> with your payment ID.
            </p>
          </section>
        </aside>
      </Container>
    </>
  );
}

/** After the hosted Payment Page: thank the member and say how the payment reaches their membership. */
function PaymentReceived({ signedIn }: { signedIn: boolean }) {
  const steps = [
    {
      title: "Confirmation from Razorpay",
      text: "Razorpay sends a payment confirmation to the email address you entered. Keep its payment ID (it starts with “pay_”).",
    },
    {
      title: "We match it to your membership",
      text: "Our team checks the payment against the name, email and mobile number on your application.",
    },
    {
      title: "Your fee shows as Paid",
      text: "Once it is matched, your account and member card show your membership fee as Paid.",
    },
  ];
  return (
    <>
      <section className="bg-navy pt-16 pb-28 text-cream sm:pt-20">
        <Container className="text-center">
          <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-saffron text-navy shadow-lift">
            <CircleCheck className="size-9" strokeWidth={2.25} aria-hidden />
          </span>
          <p className="eyebrow mt-6 text-saffron">Payment received</p>
          <h1 className="heading-display mt-2 text-3xl sm:text-5xl">Thank you!</h1>
          <p className="mx-auto mt-4 max-w-xl text-cream/80">
            Your membership payment to {site.name} has gone through. Welcome to the My Yuvan community.
          </p>
        </Container>
      </section>

      <Container className="-mt-16 pb-20">
        <section className="mx-auto max-w-2xl rounded-3xl bg-white p-6 shadow-lift sm:p-8" aria-labelledby="next-h">
          <h2 id="next-h" className="heading-display text-2xl text-navy">
            What happens next
          </h2>
          <ol className="mt-6 space-y-5">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-saffron/20 font-display font-bold text-saffron-deep">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-navy">{s.title}</h3>
                  <p className="mt-0.5 text-sm text-ink-soft">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className="mt-8 rounded-2xl bg-cream/60 p-4 text-sm text-ink-soft">
            Questions about your payment? Call <strong className="text-navy">{site.contact.phone}</strong> or email{" "}
            <strong className="break-all text-navy">{site.contact.email}</strong> with your payment ID. Refunds follow our{" "}
            <Link href="/refunds" className="font-semibold text-saffron-deep underline">
              refund and cancellation policy
            </Link>
            .
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {signedIn ? (
              <ButtonLink href="/account" variant="navy" size="sm" className="flex-1">
                Go to my account <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            ) : (
              <ButtonLink href="/" variant="navy" size="sm" className="flex-1">
                Back to home <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            )}
            <ButtonLink href="/events" variant="outline" size="sm" className="flex-1">
              See upcoming events
            </ButtonLink>
          </div>
        </section>
      </Container>
    </>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] tracking-[0.15em] text-ink-soft uppercase">{label}</dt>
      <dd className={mono ? "mt-1 font-mono font-semibold break-all text-navy" : "mt-1 font-semibold text-navy"}>{value}</dd>
    </div>
  );
}

function NextStep({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Users;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="flex gap-4">
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-saffron/20 text-saffron-deep">
        <Icon className="size-5" aria-hidden />
      </span>
      <div>
        <h3 className="font-semibold text-navy">{title}</h3>
        <p className="mt-0.5 text-sm text-ink-soft">{children}</p>
      </div>
    </li>
  );
}

function SuccessSkeleton() {
  return (
    <section aria-busy="true" aria-label="Loading your receipt">
      <div className="bg-navy pt-16 pb-28 sm:pt-20">
        <Container className="flex flex-col items-center">
          <span className="block size-16 animate-pulse rounded-full bg-cream/10" />
          <span className="mt-6 block h-12 w-72 animate-pulse rounded-full bg-cream/10" />
        </Container>
      </div>
      <Container className="-mt-16 pb-20">
        <div className="h-96 animate-pulse rounded-3xl bg-white shadow-soft lg:w-7/12" />
      </Container>
    </section>
  );
}
