import { Clock, Phone, ShieldCheck } from "lucide-react";
import { FormSection } from "@/components/sections/FormSection";
import { MembershipCta } from "@/components/sections/MembershipCta";
import { PageHero } from "@/components/sections/PageHero";
import { TractionStrip } from "@/components/sections/TractionStrip";
import { DraftNote, FaqList, IconCards, NoteList, NumberedSteps } from "@/components/ui/Blocks";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TabbedPanels } from "@/components/ui/TabbedPanels";
import { businessBenefits, businessFaqs, businessSteps } from "@/data/business";
import { site } from "@/data/site";
import { BusinessListingForm, ReferralRequestForm } from "@/features/business/forms";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Business Networking",
  description:
    "Trusted referrals, partners and new markets through the My Yuvan network. List your business or request a referral from people who know your work.",
  path: "/business",
});

export default function BusinessPage() {
  return (
    <>
      <PageHero
        script="Business Networking"
        title="Business runs on trust"
        image="business-hero"
        intro="Referrals, partners and new markets through people who already know your work and vouch for it."
      >
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink href="#connect" size="lg">
            List your business
          </ButtonLink>
          <ButtonLink href="#connect" size="lg" variant="outline-light">
            Request a referral
          </ButtonLink>
        </div>
      </PageHero>

      <Section aria-labelledby="biz-benefits-title">
        <Container>
          <Reveal>
            <SectionHeader
              script="Why It Works"
              title="Opportunity travels through trust"
              id="biz-benefits-title"
              intro="The right introduction can turn into a customer, a supplier or a partner for years."
            />
          </Reveal>
          <IconCards items={businessBenefits} />
        </Container>
      </Section>

      <Section tone="beige" aria-labelledby="biz-steps-title">
        <Container>
          <Reveal>
            <SectionHeader script="How It Works" title="From listing to introduction" id="biz-steps-title" />
          </Reveal>
          <NumberedSteps steps={businessSteps} />
          <DraftNote>A members-only business directory is coming next.</DraftNote>
        </Container>
      </Section>

      <TractionStrip curveTop="text-beige" curveBottom="text-cream" />

      <FormSection
        id="connect"
        script="Get connected"
        title="List or request"
        intro="List your business so members can find you, or tell us what you need and we will find a trusted contact."
        aside={
          <NoteList
            items={[
              { icon: ShieldCheck, title: "Verified personally", text: "Every listing is checked on a short call." },
              { icon: Clock, title: "Takes 3 minutes", text: "Just the essentials; we discuss the rest." },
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
        <TabbedPanels
          label="Choose a form"
          tabs={[
            { id: "list", label: "List my business", content: <BusinessListingForm /> },
            { id: "referral", label: "I need a referral", content: <ReferralRequestForm /> },
          ]}
        />
      </FormSection>

      <Section tone="beige" aria-labelledby="biz-faq-title">
        <Container className="max-w-3xl">
          <SectionHeader script="Questions" title="Good to know" id="biz-faq-title" />
          <FaqList items={businessFaqs} />
        </Container>
      </Section>

      <MembershipCta />
    </>
  );
}
