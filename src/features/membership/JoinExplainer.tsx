import { Check } from "lucide-react";
import { site } from "@/data/site";
import { formatINR } from "@/lib/utils";
import { JoinPayButton } from "./JoinPayButton";

/** Benefits, fees (from data/site.ts) and the 3 steps to membership. */
export function JoinExplainer() {
  const { joiningFee, annualFee, benefits, steps } = site.membership;
  return (
    <div className="space-y-10">
      <div>
        <p className="eyebrow text-saffron-deep">Why join</p>
        <h2 className="heading-display mt-2 text-2xl text-navy sm:text-3xl">Membership benefits</h2>
        <ul className="mt-6 space-y-3.5">
          {benefits.map((b) => (
            <li key={b} className="flex items-start gap-3 text-ink">
              <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-navy text-saffron">
                <Check className="size-3.5" strokeWidth={3} aria-hidden />
              </span>
              {b}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative overflow-hidden rounded-3xl bg-navy p-7 text-cream shadow-soft sm:p-8">
        <span aria-hidden className="absolute -top-10 -right-10 size-36 rounded-full border border-saffron/25" />
        <p className="text-xs font-semibold tracking-[0.22em] text-saffron uppercase">Membership fee</p>
        <dl className="mt-4 space-y-3">
          <div className="flex items-baseline justify-between gap-4 border-b border-cream/15 pb-3">
            <dt className="text-cream/85">Annual membership</dt>
            <dd className="font-display text-3xl text-saffron">
              {formatINR(annualFee)}
              <span className="ml-1 font-sans text-sm text-cream/70">/ year</span>
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-cream/85">One-time joining fee</dt>
            <dd className="font-display text-2xl text-cream">{formatINR(joiningFee)}</dd>
          </div>
        </dl>
        <JoinPayButton amountLabel={formatINR(joiningFee + annualFee)} />
        <p className="mt-3 text-xs text-cream/70">
          Pay online by UPI, card, net banking or wallet once our team has verified your application.
        </p>
      </div>

      <div>
        <p className="eyebrow text-saffron-deep">How it works</p>
        <h2 className="heading-display mt-2 text-2xl text-navy sm:text-3xl">Three simple steps</h2>
        <ol className="relative mt-6 space-y-6 border-l-2 border-dashed border-saffron/40 pl-8">
          {steps.map((s, i) => (
            <li key={s.title} className="relative">
              <span className="absolute top-0 -left-[3.05rem] inline-flex size-9 items-center justify-center rounded-full bg-saffron-deep font-display text-white shadow-soft">
                {i + 1}
              </span>
              <h3 className="font-display text-lg tracking-wide text-navy uppercase">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
