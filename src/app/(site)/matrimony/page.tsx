import type { ReactNode } from "react";
import { ChevronDown, Clock, FileText, Lock, Phone, ShieldCheck } from "lucide-react";
import { MembershipCta } from "@/components/sections/MembershipCta";
import { PageHero } from "@/components/sections/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Card, Dots } from "@/components/ui/Card";
import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { matrimonyFaqs, matrimonyPromises, matrimonySteps, privacyPromises } from "@/data/matrimony";
import { site } from "@/data/site";
import { BiodataForm } from "@/features/matrimony/BiodataForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Matrimony & Matchmaking",
  description:
    "Verified, family-first matchmaking for the Maheshwari community. Submit a biodata privately; the My Yuvan team verifies every profile and makes personal introductions with consent.",
  path: "/matrimony",
});

export default function MatrimonyPage() {
  return (
    <>
      <PageHero
        script="Matrimony & Matchmaking"
        title="Introductions, not swipes"
        image="matrimony-hero"
        intro="Verified, family-first matchmaking for the Maheshwari community, built on the same trust as every My Yuvan introduction."
      >
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink href="#biodata" size="lg">
            Submit a biodata
          </ButtonLink>
          <ButtonLink href="#how-it-works" size="lg" variant="outline-light">
            How it works
          </ButtonLink>
        </div>
      </PageHero>

      {/* Promise */}
      <Section aria-labelledby="promise-title">
        <Container>
          <Reveal>
            <SectionHeader
              script="Our Promise"
              title="Matchmaking you can trust"
              id="promise-title"
              intro="No public profiles, no endless scrolling. A small, careful team that knows the community."
            />
          </Reveal>
          <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {matrimonyPromises.map((p, i) => {
              const Icon = p.icon;
              return (
                <Reveal as="li" key={p.title} delay={i * 0.06}>
                  <Card interactive className="h-full p-7 text-center">
                    <span className="mx-auto inline-flex size-16 items-center justify-center rounded-t-full rounded-b-2xl bg-teal-deep text-saffron">
                      <Icon className="size-7" strokeWidth={1.5} aria-hidden />
                    </span>
                    <h3 className="mt-5 font-display text-lg tracking-wide text-teal-deep uppercase">{p.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{p.text}</p>
                  </Card>
                </Reveal>
              );
            })}
          </ul>
        </Container>
      </Section>

      {/* How it works */}
      <Section tone="beige" id="how-it-works" aria-labelledby="how-title" className="scroll-mt-16">
        <Container>
          <Reveal>
            <SectionHeader script="How It Works" title="From biodata to introduction" id="how-title" />
          </Reveal>
          <ol className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            <span aria-hidden className="absolute top-7 right-[12%] left-[12%] hidden border-t-2 border-dashed border-coral/40 lg:block" />
            {matrimonySteps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 0.08} className="relative text-center">
                <span className="relative mx-auto inline-flex size-14 items-center justify-center rounded-full bg-coral-strong font-display text-xl text-white shadow-soft ring-8 ring-beige">
                  {i + 1}
                </span>
                <h3 className="mt-5 font-display text-lg tracking-wide text-teal-deep uppercase">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-soft">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </Container>
      </Section>

      {/* Privacy */}
      <Section tone="dark" aria-labelledby="privacy-title" className="overflow-hidden">
        <Container className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
          <Reveal className="relative mx-auto w-full max-w-sm lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-3xl border border-saffron/30">
              <Media image="matrimony-family" sizes="(min-width: 1024px) 35vw, 80vw" />
            </div>
            <Dots className="-right-4 -bottom-2 h-16 w-12" />
          </Reveal>
          <div className="lg:col-span-7">
            <Reveal>
              <SectionHeader
                script="Your Privacy"
                title="Private by default"
                tone="dark"
                align="left"
                id="privacy-title"
                intro="A biodata is personal family information. We treat it that way."
              />
            </Reveal>
            <Reveal delay={0.1}>
              <ul className="mt-8 space-y-4">
                {privacyPromises.map((p) => (
                  <li key={p} className="flex items-start gap-4 rounded-2xl bg-teal px-5 py-4">
                    <Lock className="mt-0.5 size-5 shrink-0 text-saffron" aria-hidden />
                    <span className="text-cream/95">{p}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* Biodata form */}
      <Section id="biodata" aria-labelledby="biodata-title" className="scroll-mt-16">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-4">
            <p className="font-script text-3xl text-coral-strong">Get started</p>
            <h2 id="biodata-title" className="heading-display mt-2 text-2xl text-teal-deep sm:text-3xl">
              Submit a biodata
            </h2>
            <p className="mt-4 leading-relaxed text-ink-soft">
              Candidates and their families can submit. Our team reviews every biodata personally.
            </p>
            <ul className="mt-8 space-y-5 text-sm">
              <Note icon={Clock} title="About 5 minutes">
                Four short steps. You can go back and edit before submitting.
              </Note>
              <Note icon={FileText} title="Keep these handy">
                Date of birth, education, profession and basic family details.
              </Note>
              <Note icon={ShieldCheck} title="No photos needed now">
                We request photos privately after the verification call.
              </Note>
              <Note icon={Phone} title="Prefer to talk?">
                Call <span className="font-semibold text-teal-deep">{site.contact.phone}</span> and we will help you fill
                it in.
              </Note>
            </ul>
          </div>
          <div className="min-w-0 lg:col-span-8">
            <div className="rounded-3xl bg-white p-6 shadow-lift sm:p-10">
              <BiodataForm />
            </div>
          </div>
        </Container>
      </Section>

      {/* FAQ */}
      <Section tone="beige" aria-labelledby="faq-title">
        <Container className="max-w-3xl">
          <SectionHeader script="Questions" title="Good to know" id="faq-title" />
          <div className="mt-12 space-y-3">
            {matrimonyFaqs.map((f) => (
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

      <MembershipCta />
    </>
  );
}

function Note({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Clock;
  title: string;
  children: ReactNode;
}) {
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
