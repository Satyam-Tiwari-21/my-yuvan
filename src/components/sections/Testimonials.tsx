"use client";

import { ChevronLeft, ChevronRight, Info, Star } from "lucide-react";
import { useRef } from "react";
import { Tag } from "@/components/ui/Pill";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { hasPlaceholderTestimonials, visibleTestimonials as testimonials } from "@/data/testimonials";
import { initials } from "@/lib/utils";

/**
 * Scroll-snap carousel: swipe on touch, arrow buttons on desktop, and every
 * card is reachable by keyboard (the track is focusable and scrolls with arrow keys).
 */
export function Testimonials() {
  const trackRef = useRef<HTMLUListElement>(null);

  const scrollByCard = (dir: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.querySelector("li");
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap || "0");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: dir * (card.clientWidth + gap), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    testimonials.length === 0 ? null : (
    <Section tone="beige" aria-labelledby="testimonials-title">
      <Container>
        <Reveal>
          <SectionHeader script="Voices" title="What members say" id="testimonials-title" />
        </Reveal>

        {hasPlaceholderTestimonials && (
          <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-ink-soft">
            <Info className="size-4 text-coral-strong" aria-hidden />
            Sample testimonials shown for layout. Real member stories are coming soon.
          </p>
        )}

        <ul
          ref={trackRef}
          tabIndex={0}
          aria-roledescription="carousel"
          aria-label="Member testimonials"
          className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pt-2 pb-8 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:scroll-px-0 lg:px-0"
        >
          {testimonials.map((t, i) => (
            <li
              key={t.id}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${testimonials.length}`}
              className="w-[85%] shrink-0 snap-start sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]"
            >
              <figure className="flex h-full flex-col rounded-3xl bg-white p-7 shadow-soft sm:p-8">
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5" role="img" aria-label={`Rated ${t.rating} out of 5`}>
                    {Array.from({ length: 5 }, (_, n) => (
                      <Star
                        key={n}
                        aria-hidden
                        className={n < t.rating ? "size-4 fill-saffron text-saffron" : "size-4 text-saffron/40"}
                      />
                    ))}
                  </div>
                  {t.isPlaceholder && <Tag tone="outline">Sample</Tag>}
                </div>
                <blockquote className="mt-5 flex-1 text-base leading-relaxed text-ink">“{t.quote}”</blockquote>
                <figcaption className="mt-7 flex items-center gap-4 border-t border-beige pt-6">
                  <span
                    aria-hidden
                    className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-teal-deep font-display text-lg text-saffron"
                  >
                    {initials(t.name)}
                  </span>
                  <span>
                    <span className="block font-semibold text-teal-deep">{t.name}</span>
                    <span className="block text-sm text-ink-soft">{t.city}</span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <div className="flex justify-center gap-3">
          <ArrowButton direction="prev" onClick={() => scrollByCard(-1)} />
          <ArrowButton direction="next" onClick={() => scrollByCard(1)} />
        </div>
      </Container>
    </Section>
    )
  );
}

function ArrowButton({ direction, onClick }: { direction: "prev" | "next"; onClick: () => void }) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "prev" ? "Previous testimonial" : "Next testimonial"}
      className="inline-flex size-12 items-center justify-center rounded-full border-2 border-teal-deep/20 bg-white text-teal-deep shadow-soft transition-colors hover:border-coral-strong hover:bg-coral-strong hover:text-white"
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
