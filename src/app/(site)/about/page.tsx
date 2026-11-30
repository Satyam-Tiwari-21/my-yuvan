import { AboutStory } from "@/components/sections/AboutStory";
import { Directors } from "@/components/sections/Directors";
import { MembershipCta } from "@/components/sections/MembershipCta";
import { PageHero } from "@/components/sections/PageHero";
import { TractionStrip } from "@/components/sections/TractionStrip";
import { VerticalsGrid } from "@/components/sections/VerticalsGrid";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About Us",
  description:
    "My Yuvan House of Brands is a membership-based community network from Indore, starting with the Maheshwari community. Meet our directors and the eight verticals behind one trusted network.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHero script="About My Yuvan" title="Rooted in trust. Rising together." intro={site.positioning} />
      <AboutStory />
      <TractionStrip />
      <Directors tone="cream" />
      <VerticalsGrid />
      <MembershipCta />
    </>
  );
}
