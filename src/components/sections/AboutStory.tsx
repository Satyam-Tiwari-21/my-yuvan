import { Quote } from "lucide-react";
import { Dots } from "@/components/ui/Card";
import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { site } from "@/data/site";

export function AboutStory({ headingAs = "h2" }: { headingAs?: "h1" | "h2" }) {
  return (
    <Section id="our-story" aria-labelledby="our-story-title">
      <Container className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
        <Reveal className="relative mx-auto w-full max-w-md lg:col-span-5">
          {/* Arched "window" frame */}
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-3xl shadow-lift">
            <Media image="about-story" sizes="(min-width: 1024px) 40vw, 90vw" />
          </div>
          <div aria-hidden className="absolute -right-4 -bottom-4 -z-10 h-2/3 w-2/3 rounded-3xl border-2 border-saffron/60" />
          <Dots className="-top-2 -left-6 h-16 w-12" />
        </Reveal>

        <div className="lg:col-span-7">
          <Reveal>
            <SectionHeader script="Our Story" title="Who we are" align="left" as={headingAs} id="our-story-title" />
          </Reveal>
          <Reveal delay={0.1} className="mt-8 space-y-5 text-base leading-relaxed text-ink-soft sm:text-lg">
            <p>
              My Yuvan began with a simple belief: communities grow stronger when opportunity travels through
              trusted relationships.
            </p>
            <p>
              The right introduction can lead to a job, a collaboration, a life partner, a customer or a shared
              celebration. We organise those introductions through city chapters, programmes and signature events,
              so every member can find them.
            </p>
            <p>
              Starting with the Maheshwari community in Indore and Mumbai, we are building{" "}
              <strong className="font-semibold text-teal-deep">one trusted network with many ways to grow</strong>.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <figure className="relative mt-10 rounded-3xl bg-teal-deep px-7 py-8 text-cream shadow-soft sm:px-10">
              <Quote aria-hidden className="absolute -top-5 left-7 size-10 rounded-full bg-saffron p-2 text-teal-deep" />
              <blockquote className="font-display text-xl leading-snug tracking-wide sm:text-2xl">
                {site.positioning}
              </blockquote>
              <figcaption className="mt-3 font-script text-2xl text-saffron">{site.secondaryLine}</figcaption>
            </figure>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
