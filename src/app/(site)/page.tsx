import type { Metadata } from "next";
import { AboutStory } from "@/components/sections/AboutStory";
import { Directors } from "@/components/sections/Directors";
import { EventsCollage } from "@/components/sections/EventsCollage";
import { Hero } from "@/components/sections/Hero";
import { InstagramFeed } from "@/components/sections/InstagramFeed";
import { MembershipCta } from "@/components/sections/MembershipCta";
import { Testimonials } from "@/components/sections/Testimonials";
import { TractionStrip } from "@/components/sections/TractionStrip";
import { VerticalsGrid } from "@/components/sections/VerticalsGrid";
import { WhoWeServe } from "@/components/sections/WhoWeServe";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name} | ${site.tagline}` },
  description: site.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <AboutStory />
      <VerticalsGrid />
      <WhoWeServe />
      <TractionStrip />
      <EventsCollage />
      <Directors />
      <Testimonials />
      <InstagramFeed />
      <MembershipCta />
    </>
  );
}
