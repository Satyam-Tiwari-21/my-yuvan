import { MembershipCta } from "@/components/sections/MembershipCta";
import { PageHero } from "@/components/sections/PageHero";
import { events } from "@/data/events";
import { figures } from "@/data/site";
import { Container, Section } from "@/components/ui/Section";
import { EventsBrowser } from "@/features/events/EventsBrowser";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Signature Events",
  description:
    `${events.length} My Yuvan signature events, ${figures.events} editions so far, across culture, sport, careers, celebration and travel, from YPL cricket and KBC Quiz to Adab Ki Mehfil and our Overseas Trip.`,
  path: "/events",
});

export default function EventsPage() {
  return (
    <>
      <PageHero
        script="Moments"
        title="Signature Events"
        intro={`Culture, sport, careers, celebration and travel. ${events.length} signature events, ${figures.events} editions so far, that bring the community together all year.`}
      />
      <Section className="pt-16! sm:pt-20!">
        <Container>
          <EventsBrowser />
        </Container>
      </Section>
      <MembershipCta />
    </>
  );
}
