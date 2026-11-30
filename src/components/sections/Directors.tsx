import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { isImageReady } from "@/data/images";
import { site } from "@/data/site";
import { initials } from "@/lib/utils";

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
                  {isImageReady(d.image) ? (
                    <Media
                      image={d.image}
                      sizes="(min-width: 640px) 45vw, 90vw"
                      imgClassName="transition-transform duration-700 group-hover:scale-105 motion-reduce:group-hover:scale-100"
                    />
                  ) : (
                    <Monogram name={d.name} />
                  )}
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

/** Shown until a real portrait is added (see PENDING_IMAGES in data/images.ts). */
function Monogram({ name }: { name: string }) {
  return (
    <div role="img" aria-label={`${name} (portrait coming soon)`} className="absolute inset-0 bg-teal-deep">
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, #F6EFE3 1.2px, transparent 1.6px), linear-gradient(45deg, transparent 48%, #F6EFE3 49%, #F6EFE3 51%, transparent 52%)",
          backgroundSize: "18px 18px, 36px 36px",
        }}
      />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,rgb(227_163_59/0.25),transparent)]" />
      <div className="absolute inset-x-[22%] top-[14%] bottom-[18%] flex items-center justify-center rounded-t-full border border-saffron/50">
        <span className="font-display text-6xl tracking-[0.12em] text-saffron sm:text-7xl">{initials(name)}</span>
      </div>
    </div>
  );
}
