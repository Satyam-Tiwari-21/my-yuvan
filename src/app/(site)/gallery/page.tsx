import { Camera } from "lucide-react";
import { Suspense } from "react";
import { MembershipCta } from "@/components/sections/MembershipCta";
import { PageHero } from "@/components/sections/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Section";
import { figures } from "@/data/site";
import { GalleryBrowser } from "@/features/gallery/GalleryBrowser";
import { GalleryGrid } from "@/features/gallery/GalleryGrid";
import { pageMetadata } from "@/lib/seo";
import { getGallery } from "@/server/gallery";

export const metadata = pageMetadata({
  title: "Gallery",
  description: `Photos and videos from My Yuvan's ${figures.events} signature events: award nights, cultural evenings, quizzes, sport and celebrations in Indore and Mumbai.`,
  path: "/gallery",
});

export default async function GalleryPage() {
  const items = await getGallery();

  return (
    <>
      <PageHero
        script="Memories"
        title="Gallery"
        image="hero"
        intro="Photos and videos from our signature events, chapter meet-ups and celebrations."
      />
      <Section className="pt-16! sm:pt-20!">
        <Container>
          {items.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-3xl bg-white px-8 py-14 text-center shadow-soft">
              <Camera className="mx-auto size-10 text-coral-strong" aria-hidden />
              <h2 className="heading-display mt-4 text-2xl text-teal-deep">Photos coming soon</h2>
              <p className="mt-3 text-ink-soft">
                We are gathering pictures and videos from past events. In the meantime, see what is coming up next.
              </p>
              <div className="mt-6 flex justify-center">
                <ButtonLink href="/events">Explore events</ButtonLink>
              </div>
            </div>
          ) : (
            // Suspense: the filter reads ?event= from the URL in the browser.
            <Suspense fallback={<GalleryGrid items={items} />}>
              <GalleryBrowser items={items} />
            </Suspense>
          )}
        </Container>
      </Section>
      <MembershipCta background="bg-cream" />
    </>
  );
}
