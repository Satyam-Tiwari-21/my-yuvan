import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  /** Small handwritten-style label above the heading, e.g. "Our Story". */
  script: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "center" | "left";
  /** "dark" when the header sits on a teal background. */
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
          "font-script text-3xl leading-none sm:text-4xl",
          // Coral on light (large text, 3.5:1), saffron on dark (6.2:1).
          tone === "dark" ? "text-saffron" : "text-coral-strong",
        )}
      >
        {script}
      </p>
      <Heading
        id={id}
        className={cn(
          "heading-display mt-3 text-3xl sm:text-4xl lg:text-5xl",
          tone === "dark" ? "text-cream" : "text-teal-deep",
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

/** Small decorative divider: line · dot · line. */
export function Ornament({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  return (
    <div aria-hidden className={cn("flex w-28 items-center gap-2", className)}>
      <span className={cn("h-px flex-1", tone === "dark" ? "bg-saffron/60" : "bg-coral/50")} />
      <span className="size-1.5 rotate-45 bg-coral" />
      <span className={cn("h-px flex-1", tone === "dark" ? "bg-saffron/60" : "bg-coral/50")} />
    </div>
  );
}
