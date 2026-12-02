import { PageHero } from "@/components/sections/PageHero";
import { FaqList } from "@/components/ui/Blocks";
import { Container, Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { membershipFaqs } from "@/data/chapters";
import { figures, site } from "@/data/site";
import { JoinExplainer } from "@/features/membership/JoinExplainer";
import { MembershipForm } from "@/features/membership/MembershipForm";
import { pageMetadata } from "@/lib/seo";
import { formatINR } from "@/lib/utils";

export const metadata = pageMetadata({
  title: "Become a Member",
  description: `Apply to join My Yuvan, the trusted Maheshwari community network of ${figures.members} members. Annual membership ${formatINR(
    site.membership.annualFee,
  )} + ${formatINR(site.membership.joiningFee)} joining fee. Apply online in 3 minutes; our team calls you within 48 hours.`,
  path: "/join",
});

export default function JoinPage() {
  return (
    <>
      <PageHero
        script="Membership"
        title="Join My Yuvan"
        image="join-hero"
        intro={`Become one of ${figures.members} members in one trusted network with many ways to grow. Apply in about three minutes and our team will be in touch within 48 hours.`}
      />
      <Section className="pt-16! sm:pt-20!">
        <Container className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-5">
            <JoinExplainer />
          </div>
          <div className="min-w-0 lg:col-span-7">
            <div id="apply" className="rounded-3xl bg-white p-6 shadow-lift sm:p-10">
              <p className="font-script text-3xl text-coral-strong">Apply now</p>
              <h2 className="heading-display mt-1 mb-8 text-2xl text-teal-deep sm:text-3xl">Membership application</h2>
              <MembershipForm />
            </div>
          </div>
        </Container>
      </Section>
      <Section tone="beige" aria-labelledby="join-faq-title">
        <Container className="max-w-3xl">
          <SectionHeader script="Questions" title="Membership FAQ" id="join-faq-title" />
          <FaqList items={membershipFaqs} />
        </Container>
      </Section>
    </>
  );
}
