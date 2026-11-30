import { ChevronDown, Info, Lock, Phone, ShieldAlert, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { ChapterCards } from "@/components/sections/ChapterCards";
import { MembershipCta } from "@/components/sections/MembershipCta";
import { PageHero } from "@/components/sections/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CountUp } from "@/components/ui/CountUp";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { site } from "@/data/site";
import {
  chapterSteps,
  impactStats,
  programmesArePlaceholder,
  welfareFaqs,
  welfareProgrammes,
} from "@/data/welfare";
import { ChapterInterestForm } from "@/features/welfare/ChapterInterestForm";
import { WelfareForms } from "@/features/welfare/WelfareForms";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Welfare & Expansion",
  description:
    "My Yuvan looks after its own: confidential support for families in need, ways to volunteer and help, and new chapters in new cities. Request support, offer help or bring My Yuvan to your city.",
  path: "/welfare",
});

export default function WelfarePage() {
  return (
    <>
      <PageHero
        script="Welfare & Expansion"
        title="We look after our own"
        image="welfare-hero"
        intro="Quiet, dignified support for families who need it, and a network that grows city by city, one trusted chapter at a time."
      >
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink href="#support" size="lg">
            Get or give support
          </ButtonLink>
          <ButtonLink href="#chapters" size="lg" variant="outline-light">
            Start a chapter
          </ButtonLink>
        </div>
      </PageHero>

      {/* Programme areas */}
      <Section aria-labelledby="programmes-title">
        <Container>
          <Reveal>
            <SectionHeader
              script="Welfare"
              title="Standing with every family"
              id="programmes-title"
              intro="When a member or their family faces a difficult moment, the network steps in, discreetly and with care."
            />
          </Reveal>
          <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {welfareProgrammes.map((p, i) => {
              const Icon = p.icon;
              return (
                <Reveal as="li" key={p.title} delay={i * 0.06} className="sm:last:col-span-2 lg:last:col-span-1">
                  <Card interactive className="h-full p-6 text-center">
                    <span className="mx-auto inline-flex size-14 items-center justify-center rounded-t-full rounded-b-2xl bg-teal-deep text-saffron">
                      <Icon className="size-6" strokeWidth={1.6} aria-hidden />
                    </span>
                    <h3 className="mt-5 font-display text-base tracking-wide text-teal-deep uppercase">{p.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{p.text}</p>
                  </Card>
                </Reveal>
              );
            })}
          </ul>
          {programmesArePlaceholder && (
            <p className="mt-8 flex items-center justify-center gap-2 text-center text-sm text-ink-soft">
              <Info className="size-4 shrink-0 text-coral-strong" aria-hidden />
              Programme areas are being finalised and may change.
            </p>
          )}
        </Container>
      </Section>

      {/* Impact: hidden until real figures exist in data/welfare.ts */}
      {impactStats.length > 0 && (
        <section aria-labelledby="impact-title" className="bg-teal-deep py-20 text-cream">
          <Container>
            <h2 id="impact-title" className="heading-display text-center text-2xl sm:text-3xl">
              Our impact
            </h2>
            <dl className="mt-10 grid grid-cols-2 gap-8 lg:grid-cols-4">
              {impactStats.map((s) => (
                <div key={s.label} className="flex flex-col text-center">
                  <dt className="order-2 mt-2 text-sm text-cream/80">{s.label}</dt>
                  <dd className="order-1 font-display text-5xl text-saffron">
                    <CountUp value={s.value} suffix={s.suffix} />
                  </dd>
                </div>
              ))}
            </dl>
          </Container>
        </section>
      )}

      {/* Support forms */}
      <Section tone="beige" id="support" aria-labelledby="support-title" className="scroll-mt-16">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-4">
            <p className="font-script text-3xl text-coral-strong">Reach out</p>
            <h2 id="support-title" className="heading-display mt-2 text-2xl text-teal-deep sm:text-3xl">
              Get or give support
            </h2>
            <p className="mt-4 leading-relaxed text-ink-soft">
              Ask for help in confidence, or offer your time, skills or resources to someone who needs them.
            </p>
            <ul className="mt-8 space-y-5 text-sm">
              <Note icon={Lock} title="Confidential">
                Requests are seen only by our welfare committee.
              </Note>
              <Note icon={ShieldCheck} title="Handled personally">
                Every request is followed up with a private call.
              </Note>
              <Note icon={Phone} title="Prefer to talk?">
                Call <span className="font-semibold text-teal-deep">{site.contact.phone}</span>.
              </Note>
            </ul>
            <div role="note" className="mt-8 flex gap-3 rounded-2xl border border-coral-strong/30 bg-white p-5 text-sm shadow-soft">
              <ShieldAlert className="mt-0.5 size-5 shrink-0 text-coral-strong" aria-hidden />
              <p className="text-ink">
                <strong className="font-semibold text-coral-strong">Beware of fake appeals.</strong> My Yuvan will never ask
                you to transfer money to a personal account. If in doubt, call us on our official number first.
              </p>
            </div>
          </div>
          <div className="min-w-0 lg:col-span-8">
            <div className="rounded-3xl bg-white p-6 shadow-lift sm:p-10">
              <WelfareForms />
            </div>
          </div>
        </Container>
      </Section>

      {/* Expansion */}
      <Section tone="dark" id="chapters" aria-labelledby="chapters-title" className="scroll-mt-16 overflow-hidden">
        <div aria-hidden className="absolute -top-32 -right-32 size-[28rem] rounded-full border border-saffron/15" />
        <Container className="relative">
          <Reveal>
            <SectionHeader
              script="Expansion"
              title="Bring My Yuvan to your city"
              tone="dark"
              id="chapters-title"
              intro="Every chapter starts with a few committed families. If you would like a trusted network in your city, we would love to help you build it."
            />
          </Reveal>

          <ChapterCards />

          <ol className="relative mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            <span aria-hidden className="absolute top-6 right-[12%] left-[12%] hidden border-t-2 border-dashed border-saffron/30 lg:block" />
            {chapterSteps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 0.08} className="relative text-center">
                <span className="relative mx-auto inline-flex size-12 items-center justify-center rounded-full bg-saffron font-display text-lg text-teal-deep ring-8 ring-teal-deep">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-display text-lg tracking-wide uppercase">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-cream/80">{s.text}</p>
              </Reveal>
            ))}
          </ol>

          <div id="chapter-form" className="mx-auto mt-16 max-w-3xl scroll-mt-24 rounded-3xl bg-white p-6 text-ink shadow-lift sm:p-10">
            <p className="font-script text-3xl text-coral-strong">Start a chapter</p>
            <h3 className="heading-display mt-1 mb-8 text-2xl text-teal-deep sm:text-3xl">Register your city</h3>
            <ChapterInterestForm />
          </div>
        </Container>
      </Section>

      {/* FAQ */}
      <Section aria-labelledby="welfare-faq-title">
        <Container className="max-w-3xl">
          <SectionHeader script="Questions" title="Good to know" id="welfare-faq-title" />
          <div className="mt-12 space-y-3">
            {welfareFaqs.map((f) => (
              <details key={f.q} className="group rounded-2xl bg-white shadow-soft open:shadow-lift">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-6 py-5 font-semibold text-teal-deep [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown
                    aria-hidden
                    className="size-5 shrink-0 text-coral-strong transition-transform duration-300 group-open:rotate-180"
                  />
                </summary>
                <p className="px-6 pb-6 leading-relaxed text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </Section>

      <MembershipCta background="bg-cream" />
    </>
  );
}

function Note({ icon: Icon, title, children }: { icon: typeof Lock; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-saffron/20 text-coral-strong">
        <Icon className="size-[18px]" aria-hidden />
      </span>
      <span>
        <span className="block font-semibold text-teal-deep">{title}</span>
        <span className="text-ink-soft">{children}</span>
      </span>
    </li>
  );
}
