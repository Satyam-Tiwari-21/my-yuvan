import { CalendarCheck, ClipboardList, Phone } from "lucide-react";
import { FormSection } from "@/components/sections/FormSection";
import { MembershipCta } from "@/components/sections/MembershipCta";
import { PageHero } from "@/components/sections/PageHero";
import { DraftNote, FaqList, IconCards, NoteList, NumberedSteps } from "@/components/ui/Blocks";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { eventMgmtFaqs, eventProcess, eventServices, portfolioSlugs } from "@/data/eventManagement";
import { getEvent } from "@/data/events";
import { figures, site } from "@/data/site";
import { EventEnquiryForm } from "@/features/eventManagement/forms";
import { EventTile } from "@/features/events/EventTile";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Brand & Event Management",
  description:
    `The team behind My Yuvan's ${figures.events} signature events can plan yours: community and cultural events, business events, brand activations and celebrations.`,
  path: "/event-management",
});

export default function EventManagementPage() {
  const portfolio = portfolioSlugs.map(getEvent).filter((e) => e !== undefined);
  return (
    <>
      <PageHero
        script="Brand & Event Management"
        title="Events, planned with care"
        image="event-management-hero"
        intro={`The team behind ${figures.events} signature events can bring the same care to yours, from the first idea to the last guest home.`}
      >
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink href="#enquiry" size="lg">
            Plan an event
          </ButtonLink>
          <ButtonLink href="#portfolio" size="lg" variant="outline-light">
            See our work
          </ButtonLink>
        </div>
      </PageHero>

      <Section aria-labelledby="em-services-title">
        <Container>
          <Reveal>
            <SectionHeader
              script="What We Do"
              title="Occasions we bring to life"
              id="em-services-title"
              intro="Thoughtful events and brand experiences, planned end to end."
            />
          </Reveal>
          <IconCards items={eventServices} columns={5} />
          <DraftNote>Service list is being finalised; ask us about anything not listed.</DraftNote>
        </Container>
      </Section>

      <Section tone="beige" id="portfolio" aria-labelledby="em-portfolio-title" className="scroll-mt-16">
        <Container>
          <Reveal>
            <SectionHeader
              script="Our Work"
              title="Signature events we produce"
              id="em-portfolio-title"
              intro="A few of the events our team plans and runs for the My Yuvan community every year."
            />
          </Reveal>
          <ul className="mt-12 grid auto-rows-[220px] gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {portfolio.map((e, i) => (
              <li key={e.slug} className={i === 0 ? "sm:row-span-2" : ""}>
                <EventTile event={e} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="h-full" />
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section aria-labelledby="em-process-title">
        <Container>
          <Reveal>
            <SectionHeader script="How We Work" title="From brief to memories" id="em-process-title" />
          </Reveal>
          <NumberedSteps steps={eventProcess} tone="cream" />
        </Container>
      </Section>

      <FormSection
        id="enquiry"
        tone="beige"
        script="Let's plan"
        title="Tell us about your event"
        intro="Share a few details and our events team will get back to you with ideas and a plan."
        aside={
          <NoteList
            items={[
              { icon: ClipboardList, title: "No obligation", text: "An enquiry is just the start of a conversation." },
              { icon: CalendarCheck, title: "Dates fill up", text: "Festival season books early; reach out in good time." },
              {
                icon: Phone,
                title: "Prefer to talk?",
                text: (
                  <>
                    Call <span className="font-semibold text-teal-deep">{site.contact.phone}</span>.
                  </>
                ),
              },
            ]}
          />
        }
      >
        <EventEnquiryForm />
      </FormSection>

      <Section aria-labelledby="em-faq-title">
        <Container className="max-w-3xl">
          <SectionHeader script="Questions" title="Good to know" id="em-faq-title" />
          <FaqList items={eventMgmtFaqs} />
        </Container>
      </Section>

      <MembershipCta background="bg-cream" />
    </>
  );
}
