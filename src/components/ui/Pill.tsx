import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Small tag: category labels, "Coming soon", "Sample". */
export function Tag({
  children,
  tone = "saffron",
  className,
}: {
  children: ReactNode;
  tone?: "saffron" | "coral" | "teal" | "cream" | "outline";
  className?: string;
}) {
  const tones = {
    saffron: "bg-saffron text-navy",
    coral: "bg-saffron-deep text-white",
    teal: "bg-navy text-cream",
    cream: "bg-cream text-navy",
    outline: "border border-navy/30 text-navy",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 text-[11px] font-bold tracking-wider uppercase",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

type PillOption<T extends string> = { id: T; label: string };

/**
 * Square filter buttons. Active = filled saffron with navy text, inactive = outline.
 * Implemented as toggle buttons (aria-pressed) for simple keyboard use.
 */
export function PillTabs<T extends string>({
  options,
  value,
  onChange,
  label,
  tone = "light",
  className,
}: {
  options: ReadonlyArray<PillOption<T>>;
  value: T;
  onChange: (value: T) => void;
  label: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap justify-center gap-2.5", className)}>
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.id)}
            className={cn(
              "border-2 px-5 py-2 font-display text-sm font-bold tracking-[0.08em] uppercase transition-colors duration-200",
              active
                ? "border-saffron bg-saffron text-navy"
                : tone === "dark"
                  ? "border-cream/40 text-cream hover:border-saffron hover:text-saffron"
                  : "border-navy/25 text-navy hover:border-saffron-deep hover:text-saffron-deep",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
