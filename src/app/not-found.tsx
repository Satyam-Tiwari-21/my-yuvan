import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SkipLink } from "@/components/layout/SkipLink";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { Ornament } from "@/components/ui/SectionHeader";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <SkipLink />
      <Navbar />
      <main id="main" className="flex-1">
    <section className="relative isolate overflow-hidden bg-teal-deep text-cream">
      <div aria-hidden className="absolute -top-32 -right-32 -z-10 size-[30rem] rounded-full border border-saffron/15" />
      <span aria-hidden className="absolute top-[28%] left-[10%] size-2.5 rounded-full bg-coral" />
      <span aria-hidden className="absolute top-[60%] right-[12%] size-2 rounded-full bg-saffron" />
      <Container className="flex min-h-[85svh] flex-col items-center justify-center py-36 text-center">
        <p className="font-display text-7xl tracking-[0.2em] text-saffron/90 sm:text-9xl">404</p>
        <p className="mt-6 font-script text-3xl text-saffron sm:text-4xl">Lost your way?</p>
        <h1 className="heading-display mt-3 text-3xl sm:text-5xl">Page not found</h1>
        <Ornament tone="dark" className="mx-auto mt-6" />
        <p className="mt-6 max-w-md text-cream/85">
          The page you are looking for may have moved. Let us take you somewhere familiar.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/events" variant="outline-light">
            Explore events
          </ButtonLink>
        </div>
      </Container>
    </section>
      </main>
      <Footer />
    </>
  );
}
