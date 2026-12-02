import { ArrowRight, Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Container } from "@/components/ui/Section";
import { figures, site } from "@/data/site";
import { formatINR } from "@/lib/utils";

/** Saffron band with a navy pricing card. Sits directly above the footer. */
export function MembershipCta() {
  const { joiningFee, annualFee, benefits } = site.membership;
  return (
    <section aria-labelledby="membership-cta-title" className="bg-saffron text-navy">
      <Container className="grid items-center gap-12 py-20 sm:py-24 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <Reveal>
          <p className="eyebrow">Membership</p>
          <h2 id="membership-cta-title" className="heading-display mt-2 text-5xl sm:text-6xl lg:text-7xl">
            Join My Yuvan
          </h2>
          <div aria-hidden className="mt-5 h-1 w-14 bg-navy" />
          <p className="mt-6 max-w-md text-lg leading-relaxed font-medium">
            Join {figures.members} members. One membership opens every door in the network: your chapter, our events
            and all eight verticals.
          </p>
          <div className="mt-8">
            <ButtonLink href="/contact" size="lg" variant="outline">
              Talk to us
            </ButtonLink>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="bg-navy p-8 text-white shadow-lift sm:p-10">
            <p className="text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">Annual membership</p>
            <p className="mt-1">
              <span className="font-display text-6xl font-bold text-saffron">{formatINR(annualFee)}</span>
              <span className="ml-1 text-white/80">/ year</span>
            </p>
            <p className="mt-1 text-sm text-white/75">+ {formatINR(joiningFee)} one-time joining fee</p>
            <ul className="mt-8 space-y-4 border-t border-white/15 pt-8">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center bg-saffron text-navy">
                    <Check className="size-3.5" strokeWidth={3} aria-hidden />
                  </span>
                  <span className="text-white/95">{b}</span>
                </li>
              ))}
            </ul>
            <ButtonLink href="/join" size="lg" className="mt-8 w-full">
              Join My Yuvan <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
