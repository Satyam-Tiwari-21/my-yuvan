import type { ReactNode } from "react";
import { Container } from "@/components/ui/Section";
import { Media } from "@/components/ui/Media";
import { Ornament } from "@/components/ui/SectionHeader";

/** Navy hero used at the top of inner pages: grayscale photo, navy overlay, left-aligned title. */
export function PageHero({
  script,
  title,
  intro,
  image = "page-hero",
  children,
}: {
  script: string;
  title: ReactNode;
  intro?: ReactNode;
  image?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate">
      <div className="relative isolate overflow-hidden border-b-4 border-saffron bg-navy">
        <Media image={image} sizes="100vw" priority className="-z-20 grayscale" showLabel={false} decorative />
        <div aria-hidden className="absolute inset-0 -z-10 bg-navy/75" />
        <Container className="py-16 sm:py-20 lg:py-24">
          <div className="max-w-4xl">
            <p className="animate-hero-in eyebrow text-saffron">{script}</p>
            <h1 className="heading-display mt-3 animate-hero-in text-4xl text-white [animation-delay:100ms] sm:text-6xl lg:text-7xl">
              {title}
            </h1>
            <Ornament className="mt-6" />
            {intro && (
              <p className="mt-6 max-w-2xl animate-hero-in text-base leading-relaxed text-white/90 [animation-delay:200ms] sm:text-lg">
                {intro}
              </p>
            )}
            {children && <div className="mt-8 animate-hero-in [animation-delay:300ms]">{children}</div>}
          </div>
        </Container>
      </div>
    </section>
  );
}
