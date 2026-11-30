import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { alsoServed, audiences } from "@/data/audiences";

export function WhoWeServe() {
  return (
    <Section aria-labelledby="who-we-serve-title">
      <Container>
        <Reveal>
          <SectionHeader
            script="Who We Serve"
            title="A network for every member"
            id="who-we-serve-title"
            intro="From first jobs to family milestones, My Yuvan brings the right people together."
          />
        </Reveal>
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {audiences.map((a, i) => {
            const Icon = a.icon;
            return (
              <Reveal as="li" key={a.title} delay={(i % 3) * 0.08}>
                <Card interactive className="flex h-full items-start gap-5 p-7">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-saffron/20 text-coral-strong">
                    <Icon className="size-5" aria-hidden strokeWidth={1.8} />
                  </span>
                  <div>
                    <h3 className="font-display text-lg tracking-wide text-teal-deep uppercase">{a.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{a.text}</p>
                  </div>
                </Card>
              </Reveal>
            );
          })}
        </ul>
        <Reveal>
          <p className="mx-auto mt-12 max-w-2xl text-center text-sm text-ink-soft">
            <span className="font-semibold text-teal-deep">Also partnering with </span>
            {alsoServed.join(" · ")}
          </p>
        </Reveal>
      </Container>
    </Section>
  );
}
