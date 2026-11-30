import { AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/Section";

/** Simple long-form layout for policy pages, with a visible "draft" notice. */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <>
      <section className="bg-teal-deep pt-32 pb-16 text-cream sm:pt-40">
        <Container className="max-w-3xl">
          <p className="font-script text-3xl text-saffron">My Yuvan</p>
          <h1 className="heading-display mt-2 text-3xl sm:text-5xl">{title}</h1>
          <p className="mt-4 text-sm text-cream/75">Last updated {updated}</p>
        </Container>
      </section>
      <Container className="max-w-3xl py-14 sm:py-20">
        <p
          role="note"
          className="flex items-start gap-3 rounded-2xl border border-saffron/50 bg-saffron/15 px-5 py-4 text-sm text-ink"
        >
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-coral-strong" aria-hidden />
          <span>
            <strong>Draft for legal review.</strong> This page explains how the website handles personal data in plain
            language. It must be reviewed by a qualified lawyer before the site goes live.
          </span>
        </p>
        <div className="legal mt-10 space-y-8 text-base leading-relaxed text-ink [&_h2]:font-display [&_h2]:text-xl [&_h2]:tracking-wide [&_h2]:text-teal-deep [&_h2]:uppercase [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_p]:text-ink-soft [&_ul]:space-y-1.5 [&_ul]:text-ink-soft">
          {children}
        </div>
      </Container>
    </>
  );
}
