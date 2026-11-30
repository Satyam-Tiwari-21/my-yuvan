import { ArrowRight, Phone } from "lucide-react";
import { ChapterCards } from "@/components/sections/ChapterCards";
import { PageHero } from "@/components/sections/PageHero";
import { FaqList, IconCards, NumberedSteps } from "@/components/ui/Blocks";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { chapterBenefits, chapterSteps, membershipFaqs } from "@/data/chapters";
import { site } from "@/data/site";
import { JoinExplainer } from "@/features/membership/JoinExplainer";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Chapters & Membership",
  description:
    "My Yuvan city chapters in Indore and Mumbai bring members together close to home. See membership benefits and fees, apply online, or start a chapter in your city.",
  path: "/chapters",
});

export default function ChaptersPage() {
  return (
    <>
      <PageHero
        script="Chapters & Membership"
        title="Your city, your circle"
        image="chapters-hero"
        intro="City chapters bring members together close to home, and connect every city into one trusted network."
      >
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink href="/join" size="lg">
            Apply for membership
          </ButtonLink>
          <ButtonLink href="#cities" size="lg" variant="outline-light">
            Our chapters
          </ButtonLink>
        </div>
      </PageHero>

      <Section aria-labelledby="ch-benefits-title">
        <Container>
          <Reveal>
            <SectionHeader
              script="Why Chapters"
              title="Close to home, connected to all"
              id="ch-benefits-title"
              intro="Your chapter is where the network becomes personal: faces you know, in a city you share."
            />
          </Reveal>
          <IconCards items={chapterBenefits} />
        </Container>
      </Section>

      <Section tone="dark" id="cities" aria-labelledby="ch-cities-title" className="scroll-mt-16 overflow-hidden">
        <div aria-hidden className="absolute -top-32 -right-32 size-[28rem] rounded-full border border-saffron/15" />
        <Container className="relative">
          <Reveal>
            <SectionHeader
              script="Our Chapters"
              title="Where we meet"
              tone="dark"
              id="ch-cities-title"
              intro="Meeting details and chapter contacts are shared with members after joining."
            />
          </Reveal>
          <ChapterCards yourCityHref="/welfare#chapter-form" yourCityText="Start a chapter in your city" />
          <NumberedSteps steps={chapterSteps} tone="dark" />
        </Container>
      </Section>

      <Section aria-labelledby="ch-membership-title">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-6">
            <JoinExplainer />
          </div>
          <div className="min-w-0 lg:col-span-6">
            <div className="rounded-3xl bg-teal-deep p-8 text-cream shadow-lift sm:p-10 lg:sticky lg:top-28">
              <p className="font-script text-3xl text-saffron">Ready?</p>
              <h2 id="ch-membership-title" className="heading-display mt-2 text-2xl sm:text-3xl">
                Join your chapter
              </h2>
              <p className="mt-4 leading-relaxed text-cream/85">
                Apply online in about three minutes. Our team calls you within 48 hours for a short review call.
              </p>
              <ButtonLink href="/join" size="lg" className="mt-8 w-full sm:w-auto">
                Apply for membership <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <p className="mt-6 flex items-center gap-2 text-sm text-cream/75">
                <Phone className="size-4 text-saffron" aria-hidden /> Questions? Call {site.contact.phone}
              </p>
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="beige" aria-labelledby="ch-faq-title">
        <Container className="max-w-3xl">
          <SectionHeader script="Questions" title="Membership FAQ" id="ch-faq-title" />
          <FaqList items={membershipFaqs} />
        </Container>
      </Section>
    </>
  );
}
