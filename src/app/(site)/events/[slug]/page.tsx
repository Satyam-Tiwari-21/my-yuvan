import { CalendarDays, ChevronLeft, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/sections/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Pill";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { categoryLabel, events, getEvent } from "@/data/events";
import { EventCard } from "@/features/events/EventCard";
import { EventGallery } from "@/features/events/EventGallery";
import { GalleryGrid } from "@/features/gallery/GalleryGrid";
import { InterestForm } from "@/features/events/InterestForm";
import { pageMetadata } from "@/lib/seo";
import { getEventGallery } from "@/server/gallery";

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const event = getEvent(slug);
  if (!event) return { title: "Event not found" };
  return pageMetadata({ title: event.name, description: `${event.short} A My Yuvan signature event.`, path: `/events/${slug}` });
}

const TBA = "To be announced";

/**
 * Every real slug is prerendered at build time (generateStaticParams), so this
 * page is static. `instant = false` lets it await params before rendering, which
 * means an unknown slug returns a true HTTP 404 instead of a streamed fallback.
 */
export const instant = false;

export default async function EventPage({ params }: PageProps<"/events/[slug]">) {
  const { slug } = await params;
  const event = getEvent(slug);
  if (!event) notFound();

  const media = await getEventGallery(event.slug);
  const PREVIEW = 6;
  // [tenure, item count], newest first (media is already in that order).
  const tenures = [...Map.groupBy(media.filter((m) => m.tenure), (m) => m.tenure!)].map(([t, list]) => [t, list.length] as const);

  const related = [
    ...events.filter((e) => e.category === event.category && e.slug !== event.slug),
    ...events.filter((e) => e.category !== event.category),
  ].slice(0, 3);

  return (
    <>
      <PageHero script={categoryLabel(event.category)} title={event.name} intro={event.short} image={event.image}>
        <div className="flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8">
          <ButtonLink href="#interest">I&apos;m interested</ButtonLink>
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-cream/85 hover:text-saffron"
          >
            <ChevronLeft className="size-4" aria-hidden /> All signature events
          </Link>
        </div>
      </PageHero>

      <Section className="pt-16! sm:pt-20!">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="font-script text-3xl text-coral-strong">About the event</p>
            <h2 className="heading-display mt-2 text-2xl text-teal-deep sm:text-3xl">{event.name}</h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-soft sm:text-lg">
              {event.description.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <Card className="mt-10 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-lg tracking-wide text-teal-deep uppercase">Next edition</h3>
                {!event.nextEdition.date && <Tag tone="outline">Details coming soon</Tag>}
              </div>
              <dl className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="flex gap-3">
                  <CalendarDays className="mt-0.5 size-5 shrink-0 text-coral-strong" aria-hidden />
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.18em] text-ink-soft uppercase">Date</dt>
                    <dd className="mt-1 font-medium text-teal-deep">{event.nextEdition.date ?? TBA}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-coral-strong" aria-hidden />
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.18em] text-ink-soft uppercase">Venue</dt>
                    <dd className="mt-1 font-medium text-teal-deep">{event.nextEdition.venue ?? TBA}</dd>
                  </div>
                </div>
              </dl>
            </Card>

            <div className="mt-14">
              <p className="font-script text-3xl text-coral-strong">Past editions</p>
              <h2 className="heading-display mt-2 mb-8 text-2xl text-teal-deep sm:text-3xl">Gallery</h2>
              {media.length > 0 ? (
                <>
                  {tenures.length > 0 && (
                    <nav aria-label="Editions by tenure" className="mb-6 flex flex-wrap gap-2">
                      {tenures.map(([tenure, count]) => (
                        <Link
                          key={tenure}
                          href={`/gallery?event=${event.slug}&tenure=${tenure}`}
                          className="rounded-full border border-teal-deep/20 bg-white px-3.5 py-1.5 text-sm text-teal-deep hover:border-teal-deep"
                        >
                          {tenure} <span className="text-ink-soft">{count}</span>
                        </Link>
                      ))}
                    </nav>
                  )}
                  <GalleryGrid items={media.slice(0, PREVIEW)} showEventNames={false} compact />
                  {media.length > PREVIEW && (
                    <div className="mt-6">
                      <ButtonLink href={`/gallery?event=${event.slug}`} variant="outline" size="sm">
                        See all {media.length} photos &amp; videos
                      </ButtonLink>
                    </div>
                  )}
                </>
              ) : (
                <EventGallery event={event} />
              )}
            </div>
          </div>

          <aside id="interest" className="scroll-mt-24 lg:col-span-5" aria-labelledby="interest-title">
            <div className="rounded-3xl bg-white p-6 shadow-lift sm:p-8 lg:sticky lg:top-28">
              <p className="font-script text-3xl text-coral-strong">Join us</p>
              <h2 id="interest-title" className="heading-display mt-1 text-2xl text-teal-deep">
                I&apos;m interested
              </h2>
              <p className="mt-2 mb-6 text-sm text-ink-soft">
                Register your interest and we will share details for the next edition first.
              </p>
              <InterestForm eventSlug={event.slug} eventName={event.name} />
            </div>
          </aside>
        </Container>
      </Section>

      <Section tone="beige">
        <Container>
          <SectionHeader script="Explore" title="More signature events" />
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {related.map((e) => (
              <li key={e.slug}>
                <EventCard event={e} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </Container>
      </Section>
    </>
  );
}
