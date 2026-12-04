"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { PillTabs } from "@/components/ui/Pill";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { eventCategories, events, type EventCategory } from "@/data/events";
import { figures } from "@/data/site";
import { EventTile } from "@/features/events/EventTile";
import { cn } from "@/lib/utils";

type Filter = "all" | EventCategory;

const filters: ReadonlyArray<{ id: Filter; label: string }> = [{ id: "all", label: "All" }, ...eventCategories];

/*
 * Collage layout: mixed tile sizes on a 12-column grid (desktop) with dense
 * packing; a 2-column masonry-style grid on mobile.
 */
// Exact tilings per tile count so the 12-column grid never leaves holes.
const BIG = "lg:col-span-5 lg:row-span-2";
const MID = "lg:col-span-4";
const TALL = "lg:col-span-3 lg:row-span-2";
const desktopLayouts: Record<number, string[]> = {
  1: ["lg:col-span-8 lg:col-start-3 lg:row-span-2"],
  2: ["lg:col-span-6 lg:row-span-2", "lg:col-span-6 lg:row-span-2"],
  3: [BIG, "lg:col-span-4 lg:row-span-2", TALL],
  4: [BIG, MID, TALL, MID],
  5: [BIG, MID, TALL, MID, "lg:col-span-12"],
  6: [BIG, MID, TALL, MID, "lg:col-span-7", "lg:col-span-5"],
  7: [BIG, MID, TALL, MID, "lg:col-span-4 lg:row-span-2", "lg:col-span-5 lg:row-span-2", TALL],
};
// 2-column masonry rhythm on mobile/tablet: tall, short, short, tall, tall, short, short…
const mobileShape = (i: number, n: number) =>
  n === 1 ? "col-span-2 row-span-2" : [0, 3, 4].includes(i % 7) ? "row-span-2" : "";

const MAX_TILES = 7;

export function EventsCollage() {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = events.filter((e) => filter === "all" || e.category === filter).slice(0, MAX_TILES);

  return (
    <Section tone="dark" aria-labelledby="events-title" className="overflow-hidden">
      <Container>
        <Reveal>
          <SectionHeader
            script="Moments"
            title="Signature Events"
            id="events-title"
            tone="dark"
            intro={`${events.length} signature events a year, ${figures.events} editions so far, across culture, sport, careers, celebration and travel.`}
          />
        </Reveal>

        <PillTabs
          options={filters}
          value={filter}
          onChange={setFilter}
          label="Filter events by category"
          tone="dark"
          className="mt-10"
        />

        <div className="relative mt-12">
          {/* Decorative scattered dots */}
          <span aria-hidden className="absolute -top-4 -left-3 size-3 rounded-full bg-saffron" />
          <span aria-hidden className="absolute top-1/3 -right-3 size-2.5 rounded-full bg-saffron" />
          <span aria-hidden className="absolute -bottom-6 left-1/3 size-2 rounded-full bg-saffron/80" />
          <span aria-hidden className="absolute -bottom-2 left-[36%] size-1.5 rounded-full bg-saffron" />

          <p aria-live="polite" className="sr-only">
            Showing {visible.length} {filter === "all" ? "" : filters.find((f) => f.id === filter)?.label} events
          </p>
          <ul
            key={filter}
            className="grid animate-hero-in auto-rows-[140px] grid-cols-2 gap-3 [grid-auto-flow:dense] sm:auto-rows-[180px] sm:gap-4 lg:auto-rows-[170px] lg:grid-cols-12 lg:gap-5"
          >
            {visible.map((e, i) => (
              <li
                key={e.slug}
                className={cn(mobileShape(i, visible.length), "lg:row-span-1", desktopLayouts[visible.length]?.[i])}
              >
                <EventTile event={e} sizes="(min-width: 1024px) 40vw, 50vw" className="h-full" />
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 text-center">
          <ButtonLink href="/events" variant="outline-light" size="lg">
            See all {events.length} events <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
