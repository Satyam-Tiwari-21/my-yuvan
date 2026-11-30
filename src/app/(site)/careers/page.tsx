import { Clock, HeartHandshake, Phone } from "lucide-react";
import { FormSection } from "@/components/sections/FormSection";
import { MembershipCta } from "@/components/sections/MembershipCta";
import { PageHero } from "@/components/sections/PageHero";
import { FaqList, IconCards, NoteList, NumberedSteps } from "@/components/ui/Blocks";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TabbedPanels } from "@/components/ui/TabbedPanels";
import { careerEventSlugs, careerFaqs, careerProgrammes, careerSteps } from "@/data/careers";
import { getEvent } from "@/data/events";
import { site } from "@/data/site";
import { MenteeForm, MentorForm } from "@/features/careers/forms";
import { EventCard } from "@/features/events/EventCard";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Skill & Career Development",
  description:
    "Mentoring, workshops and internships for young talent in the community. Find a mentor, or give back by mentoring the next generation.",
  path: "/careers",
});

export default function CareersPage() {
  const careerEvents = careerEventSlugs.map(getEvent).filter((e) => e !== undefined);
  return (
    <>
      <PageHero
        script="Skill & Career Development"
        title="Open doors for young talent"
        image="careers-hero"
        intro="Guidance, skills and a foot in the door, from people in the community who want to see you succeed."
      >
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink href="#mentoring" size="lg">
            Find a mentor
          </ButtonLink>
          <ButtonLink href="#mentoring" size="lg" variant="outline-light">
            Become a mentor
          </ButtonLink>
        </div>
      </PageHero>

      <Section aria-labelledby="career-prog-title">
        <Container>
          <Reveal>
            <SectionHeader
              script="What We Offer"
              title="Grow with the network"
              id="career-prog-title"
              intro="Whether you are choosing a course or your first job, someone in the network has been there."
            />
          </Reveal>
          <IconCards items={careerProgrammes} />
        </Container>
      </Section>

      <Section tone="beige" aria-labelledby="career-steps-title">
        <Container>
          <Reveal>
            <SectionHeader script="How It Works" title="Four simple steps" id="career-steps-title" />
          </Reveal>
          <NumberedSteps steps={careerSteps} />
        </Container>
      </Section>

      <FormSection
        id="mentoring"
        script="Get started"
        title="Find or become a mentor"
        intro="Ask for guidance, or offer your experience to someone starting out."
        aside={
          <NoteList
            items={[
              { icon: HeartHandshake, title: "Matched personally", text: "Our team suggests the right mentor for you." },
              { icon: Clock, title: "Takes 2 minutes", text: "Tell us the basics; we take it from there." },
              {
                icon: Phone,
                title: "Questions?",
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
        <TabbedPanels
          label="Choose a form"
          tabs={[
            { id: "mentee", label: "I'm looking for guidance", content: <MenteeForm /> },
            { id: "mentor", label: "I want to mentor", content: <MentorForm /> },
          ]}
        />
      </FormSection>

      <Section tone="beige" aria-labelledby="career-events-title">
        <Container>
          <Reveal>
            <SectionHeader
              script="Career Events"
              title="Learn from the best"
              id="career-events-title"
              intro="Signature events built around careers, role models and money."
            />
          </Reveal>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {careerEvents.map((e) => (
              <li key={e.slug}>
                <EventCard event={e} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section aria-labelledby="career-faq-title">
        <Container className="max-w-3xl">
          <SectionHeader script="Questions" title="Good to know" id="career-faq-title" />
          <FaqList items={careerFaqs} />
        </Container>
      </Section>

      <MembershipCta background="bg-cream" />
    </>
  );
}
