import { ChevronDown, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

/* Small content blocks shared by the vertical pages. */

export type IconItem = { title: string; text: string; icon: LucideIcon };

/** Cards with an arch-framed icon, title and one line. */
export function IconCards({ items, columns = 4 }: { items: ReadonlyArray<IconItem>; columns?: 3 | 4 | 5 }) {
  const cols = { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" }[columns];
  return (
    <ul className={cn("mt-14 grid gap-5 sm:grid-cols-2", cols)}>
      {items.map((p, i) => {
        const Icon = p.icon;
        return (
          <Reveal as="li" key={p.title} delay={(i % columns) * 0.06}>
            <Card interactive className="h-full p-7 text-center">
              <span className="mx-auto inline-flex size-16 items-center justify-center rounded-t-full rounded-b-2xl bg-teal-deep text-saffron">
                <Icon className="size-7" strokeWidth={1.5} aria-hidden />
              </span>
              <h3 className="mt-5 font-display text-lg tracking-wide text-teal-deep uppercase">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{p.text}</p>
            </Card>
          </Reveal>
        );
      })}
    </ul>
  );
}

/** Numbered process steps joined by a dashed line on desktop. */
export function NumberedSteps({
  steps,
  tone = "beige",
}: {
  steps: ReadonlyArray<{ title: string; text: string }>;
  tone?: "beige" | "cream" | "dark";
}) {
  const ring = { beige: "ring-beige", cream: "ring-cream", dark: "ring-teal-deep" }[tone];
  const dark = tone === "dark";
  return (
    <ol className={cn("relative mt-14 grid gap-10 sm:grid-cols-2 lg:gap-8", steps.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
      <span
        aria-hidden
        className={cn(
          "absolute top-7 right-[12%] left-[12%] hidden border-t-2 border-dashed lg:block",
          dark ? "border-saffron/30" : "border-coral/40",
        )}
      />
      {steps.map((s, i) => (
        <Reveal as="li" key={s.title} delay={i * 0.08} className="relative text-center">
          <span
            className={cn(
              "relative mx-auto inline-flex size-14 items-center justify-center rounded-full font-display text-xl shadow-soft ring-8",
              dark ? "bg-saffron text-teal-deep" : "bg-coral-strong text-white",
              ring,
            )}
          >
            {i + 1}
          </span>
          <h3 className={cn("mt-5 font-display text-lg tracking-wide uppercase", dark ? "text-cream" : "text-teal-deep")}>
            {s.title}
          </h3>
          <p className={cn("mx-auto mt-2 max-w-xs text-sm leading-relaxed", dark ? "text-cream/80" : "text-ink-soft")}>
            {s.text}
          </p>
        </Reveal>
      ))}
    </ol>
  );
}

/** Native <details> accordion: keyboard accessible with no JavaScript. */
export function FaqList({ items }: { items: ReadonlyArray<{ q: string; a: string }> }) {
  return (
    <div className="mt-12 space-y-3">
      {items.map((f) => (
        <details key={f.q} className="group rounded-2xl bg-white shadow-soft open:shadow-lift">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-6 py-5 font-semibold text-teal-deep [&::-webkit-details-marker]:hidden">
            {f.q}
            <ChevronDown
              aria-hidden
              className="size-5 shrink-0 text-coral-strong transition-transform duration-300 group-open:rotate-180"
            />
          </summary>
          <p className="px-6 pb-6 leading-relaxed text-ink-soft">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** Icon + title + text list for form side columns. */
export function NoteList({ items }: { items: ReadonlyArray<{ icon: LucideIcon; title: string; text: ReactNode }> }) {
  return (
    <ul className="mt-8 space-y-5 text-sm">
      {items.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex gap-4">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-saffron/20 text-coral-strong">
            <Icon className="size-[18px]" aria-hidden />
          </span>
          <span>
            <span className="block font-semibold text-teal-deep">{title}</span>
            <span className="text-ink-soft">{text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** "Being finalised" note shown under draft content blocks. */
export function DraftNote({ children }: { children: ReactNode }) {
  return <p className="mt-8 text-center text-sm text-ink-soft">{children}</p>;
}
