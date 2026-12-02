import { FileText, Handshake, Phone } from "lucide-react";
import { FormSection } from "@/components/sections/FormSection";
import { MembershipCta } from "@/components/sections/MembershipCta";
import { PageHero } from "@/components/sections/PageHero";
import { TractionStrip } from "@/components/sections/TractionStrip";
import { DraftNote, FaqList, IconCards, NoteList } from "@/components/ui/Blocks";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TabbedPanels } from "@/components/ui/TabbedPanels";
import { brandFaqs, brandSupport, partnerOptions } from "@/data/houseOfBrands";
import { figures, site } from "@/data/site";
import { BrandFeatureForm, SponsorForm } from "@/features/houseOfBrands/forms";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "House of Brands",
  description:
    `Partner with My Yuvan to reach an engaged, high-trust community of ${figures.members} members, or feature your community-built brand in the My Yuvan House of Brands.`,
  path: "/house-of-brands",
});

export default function HouseOfBrandsPage() {
  return (
    <>
      <PageHero
        script="House of Brands"
        title="Brands that belong"
        image="house-of-brands-hero"
        intro={`A home for community-built brands, and an engaged, high-trust audience of ${figures.members} members for the partners who support them.`}
      >
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink href="#partner" size="lg">
            Partner with us
          </ButtonLink>
          <ButtonLink href="#partner" size="lg" variant="outline-light">
            Feature your brand
          </ButtonLink>
        </div>
      </PageHero>

      <Section aria-labelledby="hob-partner-title">
        <Container>
          <Reveal>
            <SectionHeader
              script="For Partners"
              title="Reach a community that trusts"
              id="hob-partner-title"
              intro="Sponsors and advertisers get more than impressions: they get introduced by people the audience already trusts."
            />
          </Reveal>
          <IconCards items={partnerOptions} />
        </Container>
      </Section>

      <TractionStrip />

      <Section aria-labelledby="hob-brands-title">
        <Container>
          <Reveal>
            <SectionHeader
              script="For Community Brands"
              title="Grow your brand with us"
              id="hob-brands-title"
              intro="Built a brand in the community? The House of Brands is here to help it reach further."
            />
          </Reveal>
          <IconCards items={brandSupport} />
          <DraftNote>Partnership options are being finalised; tell us what you have in mind.</DraftNote>
        </Container>
      </Section>

      <FormSection
        id="partner"
        tone="beige"
        script="Work with us"
        title="Partner or feature"
        intro="Brands looking for an audience, and community brands looking to grow: start here."
        aside={
          <NoteList
            items={[
              { icon: Handshake, title: "Values first", text: "Every partnership is discussed personally." },
              { icon: FileText, title: "Media kit", text: "In preparation; tick the box and we will send it." },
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
            { id: "sponsor", label: "Sponsor or advertise", content: <SponsorForm /> },
            { id: "brand", label: "Feature my brand", content: <BrandFeatureForm /> },
          ]}
        />
      </FormSection>

      <Section aria-labelledby="hob-faq-title">
        <Container className="max-w-3xl">
          <SectionHeader script="Questions" title="Good to know" id="hob-faq-title" />
          <FaqList items={brandFaqs} />
        </Container>
      </Section>

      <MembershipCta background="bg-cream" />
    </>
  );
}
