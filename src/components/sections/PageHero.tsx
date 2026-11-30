import type { ReactNode } from "react";
import { Container } from "@/components/ui/Section";
import { Media } from "@/components/ui/Media";
import { Ornament } from "@/components/ui/SectionHeader";

/** Dark, arched hero used at the top of inner pages (keeps the navbar legible). */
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
      <div className="relative overflow-hidden bg-teal-deep curve-bottom">
        <Media image={image} sizes="100vw" priority className="-z-20" showLabel={false} decorative />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(21_51_47/0.88)_0%,rgb(21_51_47/0.8)_60%,rgb(42_24_18/0.88)_100%)]"
        />
        <Container className="pt-36 pb-24 text-center sm:pt-44 sm:pb-32">
          <p className="animate-hero-in font-script text-3xl text-saffron sm:text-4xl">{script}</p>
          <h1 className="heading-display mx-auto mt-4 max-w-4xl animate-hero-in text-3xl text-cream [animation-delay:100ms] sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <Ornament tone="dark" className="mx-auto mt-6" />
          {intro && (
            <p className="mx-auto mt-6 max-w-2xl animate-hero-in text-base leading-relaxed text-cream/90 [animation-delay:200ms] sm:text-lg">
              {intro}
            </p>
          )}
          {children && <div className="mt-8 animate-hero-in [animation-delay:300ms]">{children}</div>}
        </Container>
      </div>
    </section>
  );
}

