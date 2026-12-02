import { ArrowRight, ChevronDown } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { Media } from "@/components/ui/Media";
import { site } from "@/data/site";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate">
      <div className="relative flex min-h-[92svh] items-center overflow-hidden bg-teal-deep curve-bottom">
        <Media image="hero" sizes="100vw" priority className="-z-20" labelPosition="top-right" />
        {/* Dark warm overlay for legible text */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(21_51_47/0.82)_0%,rgb(21_51_47/0.7)_45%,rgb(42_24_18/0.86)_100%)]"
        />
        {/* Extra shade behind the headline so it reads over the busy photo collage */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_50%_50%,rgb(21_51_47/0.55),transparent)]"
        />
        <HeroDots />

        <Container className="pt-32 pb-28 text-center sm:pt-36 sm:pb-36">
          <p className="animate-hero-in font-script text-3xl text-saffron sm:text-4xl">{site.secondaryLine}</p>
          <h1
            id="hero-title"
            className="heading-display mx-auto mt-5 max-w-5xl animate-hero-in text-[2.15rem] text-cream [animation-delay:120ms] sm:text-6xl lg:text-7xl"
          >
            One trusted network.
            <span className="mt-2 block text-saffron">Many ways to grow.</span>
          </h1>
          <p className="mx-auto mt-7 max-w-2xl animate-hero-in text-base leading-relaxed text-cream/90 [animation-delay:240ms] sm:text-lg">
            A membership network for the Maheshwari community, starting in Indore. Business, matrimony, careers,
            culture and celebrations, all through people you trust.
          </p>
          <div className="mt-10 flex animate-hero-in flex-col items-center justify-center gap-3 [animation-delay:360ms] sm:flex-row sm:gap-4">
            <ButtonLink href="/join" size="lg" className="w-full sm:w-auto">
              Become a Member <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/events" size="lg" variant="outline-light" className="w-full sm:w-auto">
              Explore Events
            </ButtonLink>
          </div>
        </Container>

        <a
          href="#our-story"
          aria-label="Scroll to our story"
          className="absolute bottom-14 left-1/2 hidden -translate-x-1/2 rounded-full p-2 text-cream/70 hover:text-saffron sm:block"
        >
          <ChevronDown className="size-6 motion-safe:animate-bounce" aria-hidden />
        </a>
      </div>
    </section>
  );
}

function HeroDots() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <span className="absolute top-[22%] left-[8%] size-2.5 rounded-full bg-coral" />
      <span className="absolute top-[30%] left-[12%] size-1.5 rounded-full bg-saffron" />
      <span className="absolute top-[64%] right-[9%] size-3 rounded-full bg-saffron/80" />
      <span className="absolute top-[58%] right-[14%] size-1.5 rounded-full bg-coral" />
    </div>
  );
}
