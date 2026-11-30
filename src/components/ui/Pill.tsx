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
    saffron: "bg-saffron text-teal-deep",
    coral: "bg-coral-strong text-white",
    teal: "bg-teal-deep text-cream",
    cream: "bg-cream text-teal-deep",
    outline: "border border-teal-deep/30 text-teal-deep",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold tracking-wider uppercase",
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
 * Pill-shaped filter buttons. Active = filled coral, inactive = outline.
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
              "rounded-full border-2 px-5 py-2 text-sm font-medium transition-colors duration-200",
              active
                ? "border-coral-strong bg-coral-strong text-white"
                : tone === "dark"
                  ? "border-cream/40 text-cream hover:border-saffron hover:text-saffron"
                  : "border-teal-deep/25 text-teal-deep hover:border-coral-strong hover:text-coral-strong",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
