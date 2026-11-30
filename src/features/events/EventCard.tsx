import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Media } from "@/components/ui/Media";
import { Tag } from "@/components/ui/Pill";
import { categoryLabel, type SignatureEvent } from "@/data/events";

/** Card used in the events listing and "more events" rows. */
export function EventCard({ event, headingLevel = "h2" }: { event: SignatureEvent; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-soft transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-lift motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Media
          image={event.image}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          imgClassName="transition-transform duration-700 ease-out group-hover:scale-110 motion-reduce:group-hover:scale-100"
          decorative
        />
        <Tag tone="cream" className="absolute top-4 left-4 shadow-soft">
          {categoryLabel(event.category)}
        </Tag>
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <Heading className="font-display text-xl tracking-wide text-teal-deep uppercase">
          {/* Stretched link: whole card is clickable, single tab stop */}
          <Link
            href={`/events/${event.slug}`}
            prefetch
            className="after:absolute after:inset-0 after:content-['']"
          >
            {event.name}
          </Link>
        </Heading>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{event.short}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-coral-strong">
          View details
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
