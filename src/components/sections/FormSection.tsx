import type { ReactNode } from "react";
import { Container, Section } from "@/components/ui/Section";

/** Two-column section: intro + notes on the left, a white form card on the right. */
export function FormSection({
  id,
  script,
  title,
  intro,
  aside,
  tone = "cream",
  children,
}: {
  id: string;
  script: string;
  title: string;
  intro: ReactNode;
  aside?: ReactNode;
  tone?: "cream" | "beige";
  children: ReactNode;
}) {
  return (
    <Section tone={tone} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-16">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="min-w-0 lg:col-span-4">
          <p className="font-script text-3xl text-coral-strong">{script}</p>
          <h2 id={`${id}-title`} className="heading-display mt-2 text-2xl text-teal-deep sm:text-3xl">
            {title}
          </h2>
          <div className="mt-4 leading-relaxed text-ink-soft">{intro}</div>
          {aside}
        </div>
        <div className="min-w-0 lg:col-span-8">
          <div className="rounded-3xl bg-white p-6 shadow-lift sm:p-10">{children}</div>
        </div>
      </Container>
    </Section>
  );
}
