import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { Media } from "@/components/ui/Media";
import { site } from "@/data/site";

/** Home hero: grayscale photo under a navy overlay, left-aligned condensed headline. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate">
      <div className="relative isolate flex min-h-[78svh] items-center overflow-hidden bg-navy">
        <Media image="hero" sizes="100vw" priority className="-z-20 grayscale" labelPosition="top-right" />
        {/* Navy wash: even on phones (text spans the width), stronger on the left from sm up */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 max-sm:bg-navy/80 sm:bg-[linear-gradient(90deg,rgb(20_33_61/0.85)_0%,rgb(20_33_61/0.7)_55%,rgb(20_33_61/0.5)_100%)]"
        />

        <Container className="py-24 sm:py-28 lg:py-32">
          <div className="max-w-3xl">
            <p className="animate-hero-in eyebrow text-saffron">{site.secondaryLine}</p>
            <h1
              id="hero-title"
              className="heading-display mt-4 animate-hero-in text-[2.75rem] text-white [animation-delay:120ms] sm:text-7xl lg:text-8xl"
            >
              One trusted network.
              <span className="block text-saffron">Many ways to grow.</span>
            </h1>
            <div aria-hidden className="mt-6 h-1 w-20 animate-hero-in bg-saffron [animation-delay:180ms]" />
            <p className="mt-6 max-w-2xl animate-hero-in text-lg leading-relaxed text-white/90 [animation-delay:240ms] sm:text-xl">
              A membership network for the Maheshwari community, starting in Indore. Business, matrimony, careers,
              culture and celebrations, all through people you trust.
            </p>
            <div className="mt-10 flex animate-hero-in flex-col gap-3 [animation-delay:360ms] sm:flex-row sm:gap-4">
              <ButtonLink href="/join" size="lg" className="w-full sm:w-auto">
                Become a Member <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href="/events" size="lg" variant="outline-light" className="w-full sm:w-auto">
                Explore Events
              </ButtonLink>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
