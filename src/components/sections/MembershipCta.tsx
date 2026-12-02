import { ArrowRight, Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Container } from "@/components/ui/Section";
import { figures, site } from "@/data/site";
import { formatINR } from "@/lib/utils";

/** Bold dark band with pricing and benefits. Sits directly above the footer. */
export function MembershipCta({ background = "bg-beige" }: { background?: string }) {
  const { joiningFee, annualFee, benefits } = site.membership;
  return (
    <section aria-labelledby="membership-cta-title" className={`${background} pt-8`}>
      <div className="relative isolate overflow-hidden rounded-t-[2.5rem] bg-teal text-cream sm:rounded-t-[4rem] lg:rounded-t-[50%_6rem]">
        {/* Decorative arches */}
        <div aria-hidden className="absolute -top-24 -right-24 -z-10 size-80 rounded-full border border-saffron/20" />
        <div aria-hidden className="absolute -bottom-40 -left-20 -z-10 size-96 rounded-full border border-saffron/15" />
        <span aria-hidden className="absolute top-16 left-[10%] size-2.5 rounded-full bg-coral" />
        <span aria-hidden className="absolute right-[12%] bottom-20 size-2 rounded-full bg-saffron" />

        <Container className="grid items-center gap-12 py-20 sm:py-24 lg:grid-cols-2 lg:gap-20 lg:py-28">
          <Reveal>
            <p className="font-script text-3xl text-saffron sm:text-4xl">Membership</p>
            <h2 id="membership-cta-title" className="heading-display mt-3 text-3xl text-cream sm:text-5xl">
              Join My Yuvan
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-cream/85 sm:text-lg">
              Join {figures.members} members. One membership opens every door in the network: your chapter, our
              events and all eight verticals.
            </p>
            <div className="mt-8 flex flex-wrap items-end gap-x-6 gap-y-3">
              <p>
                <span className="block text-xs tracking-[0.2em] text-cream/70 uppercase">Annual membership</span>
                <span className="font-display text-5xl text-saffron sm:text-6xl">{formatINR(annualFee)}</span>
                <span className="ml-1 text-cream/80">/ year</span>
              </p>
              <p className="pb-2 text-sm text-cream/80">+ {formatINR(joiningFee)} one-time joining fee</p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <ul className="space-y-4">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-4 rounded-2xl bg-teal-deep/50 px-5 py-4">
                  <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-saffron text-teal-deep">
                    <Check className="size-3.5" strokeWidth={3} aria-hidden />
                  </span>
                  <span className="text-cream/95">{b}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/join" size="lg">
                Join My Yuvan <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href="/contact" size="lg" variant="outline-light">
                Talk to us
              </ButtonLink>
            </div>
          </Reveal>
        </Container>
      </div>
    </section>
  );
}
