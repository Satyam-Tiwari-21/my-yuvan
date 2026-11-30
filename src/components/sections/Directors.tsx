import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { site } from "@/data/site";

export function Directors({ tone = "white" }: { tone?: "white" | "cream" | "beige" }) {
  return (
    <Section tone={tone} aria-labelledby="directors-title">
      <Container>
        <Reveal>
          <SectionHeader
            script="The People Behind It"
            title="Our Directors"
            id="directors-title"
            intro="My Yuvan is led by a team committed to community-first growth."
          />
        </Reveal>
        <ul className="mx-auto mt-14 grid max-w-5xl gap-8 sm:grid-cols-2 lg:mt-16 lg:gap-12">
          {site.directors.map((d, i) => (
            <Reveal as="li" key={d.name} delay={i * 0.1}>
              <article className="group h-full overflow-hidden rounded-3xl bg-cream shadow-soft">
                <div className="relative aspect-[4/5] overflow-hidden rounded-b-[50%_8%] sm:aspect-[5/6]">
                  <Media
                    image={d.image}
                    sizes="(min-width: 640px) 45vw, 90vw"
                    imgClassName="transition-transform duration-700 group-hover:scale-105 motion-reduce:group-hover:scale-100"
                  />
                </div>
                <div className="px-7 pt-6 pb-8 text-center">
                  <h3 className="heading-display text-xl text-teal-deep sm:text-2xl">{d.name}</h3>
                  <p className="mt-2 text-xs font-semibold tracking-[0.18em] text-coral-strong uppercase">{d.role}</p>
                  <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">{d.focus}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
