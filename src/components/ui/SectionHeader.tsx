import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  /** Small uppercase label above the heading, e.g. "Our Story". */
  script: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "center" | "left";
  /** "dark" when the header sits on a navy background. */
  tone?: "light" | "dark";
  as?: "h1" | "h2";
  id?: string;
  className?: string;
};

export function SectionHeader({
  script,
  title,
  intro,
  align = "center",
  tone = "light",
  as: Heading = "h2",
  id,
  className,
}: Props) {
  return (
    <div className={cn("max-w-3xl", align === "center" ? "mx-auto text-center" : "text-left", className)}>
      <p
        className={cn(
          "eyebrow",
          // Deep saffron on light (4.9:1), saffron on navy (6.8:1).
          tone === "dark" ? "text-saffron" : "text-saffron-deep",
        )}
      >
        {script}
      </p>
      <Heading
        id={id}
        className={cn(
          "heading-display mt-2 text-4xl sm:text-5xl lg:text-6xl",
          tone === "dark" ? "text-white" : "text-navy",
        )}
      >
        {title}
      </Heading>
      <Ornament className={cn("mt-5", align === "center" && "mx-auto")} tone={tone} />
      {intro && (
        <p
          className={cn(
            "mt-6 text-base leading-relaxed sm:text-lg",
            tone === "dark" ? "text-cream/85" : "text-ink-soft",
          )}
        >
          {intro}
        </p>
      )}
    </div>
  );
}

/** Short saffron bar under headings. */
export function Ornament({ className }: { className?: string; tone?: "light" | "dark" }) {
  return <div aria-hidden className={cn("h-1 w-14 bg-saffron", className)} />;
}
