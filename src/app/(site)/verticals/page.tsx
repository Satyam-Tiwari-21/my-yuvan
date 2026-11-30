import { MembershipCta } from "@/components/sections/MembershipCta";
import { PageHero } from "@/components/sections/PageHero";
import { VerticalsGrid } from "@/components/sections/VerticalsGrid";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Our Verticals",
  description:
    "Eight ways to grow with My Yuvan: matrimony, business networking, chapters, social & cultural programmes, skills & careers, brand & event management, House of Brands, and welfare.",
  path: "/verticals",
});

export default function VerticalsPage() {
  return (
    <>
      <PageHero
        script="What We Do"
        title="Eight ways to grow"
        intro="One membership, eight verticals, all open today. Tap any vertical to explore it, get in touch or sign up. Deeper member features roll out in phases."
      />
      <VerticalsGrid tone="cream" showHeader={false} />
      <MembershipCta background="bg-cream" />
    </>
  );
}
