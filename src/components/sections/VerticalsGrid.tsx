import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Tag } from "@/components/ui/Pill";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { verticalHref, verticals } from "@/data/verticals";

export function VerticalsGrid({
  tone = "beige",
  showHeader = true,
}: {
  tone?: "beige" | "cream";
  showHeader?: boolean;
}) {
  return (
    <Section tone={tone} id="verticals" aria-labelledby={showHeader ? "verticals-title" : undefined} aria-label={showHeader ? undefined : "Our verticals"}>
      <Container>
        {showHeader && (
          <Reveal>
            <SectionHeader
              script="What We Do"
              title="Eight ways to grow"
              id="verticals-title"
              intro="Eight verticals, one membership. Each is designed to turn trusted relationships into real opportunity."
            />
          </Reveal>
        )}
        <ul className={showHeader ? "mt-14 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4" : "grid gap-5 sm:grid-cols-2 lg:grid-cols-4"}>
          {verticals.map((v, i) => {
            const Icon = v.icon;
            const live = v.href !== null;
            return (
              <Reveal as="li" key={v.slug} delay={(i % 4) * 0.06} className="h-full">
                <Link
                  href={verticalHref(v)}
                  prefetch
                  className="group relative flex h-full flex-col rounded-3xl bg-white p-7 shadow-soft transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-lift motion-reduce:hover:translate-y-0"
                >
                  <div className="flex items-start justify-between">
                    <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-teal-deep text-saffron transition-colors duration-300 group-hover:bg-coral-strong group-hover:text-white">
                      <Icon className="size-6" aria-hidden strokeWidth={1.6} />
                    </span>
                    {live ? (
                      <ArrowUpRight
                        aria-hidden
                        className="size-5 text-teal-deep/40 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-coral-strong"
                      />
                    ) : (
                      <Tag tone="outline">Coming soon</Tag>
                    )}
                  </div>
                  <h3 className="mt-6 font-display text-lg tracking-wide text-teal-deep uppercase">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{v.value}</p>
                  <span className="mt-auto pt-5 text-sm font-semibold text-coral-strong">
                    {live ? "Explore" : "Get notified"}
                    <span className="sr-only"> about {v.title}</span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </Container>
    </Section>
  );
}
