import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** Numbered progress indicator for the multi-step membership form. */
export function StepProgress({ steps, current }: { steps: ReadonlyArray<{ title: string }>; current: number }) {
  return (
    <nav aria-label="Application progress">
      <p className="sr-only">
        Step {current + 1} of {steps.length}: {steps[current]?.title}
      </p>
      <ol className="flex items-center" aria-hidden>
        {steps.map((s, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={s.title} className={cn("flex items-center", i < steps.length - 1 && "flex-1")}>
              <div className="flex flex-col items-center gap-2">
                <span
                  className={cn(
                    "inline-flex size-10 items-center justify-center rounded-full border-2 font-display text-base transition-colors duration-300",
                    done && "border-navy-soft bg-navy-soft text-cream",
                    active && "border-saffron-deep bg-saffron-deep text-white shadow-soft",
                    !done && !active && "border-navy/20 bg-white text-ink-soft",
                  )}
                >
                  {done ? <Check className="size-4" strokeWidth={3} /> : i + 1}
                </span>
                <span
                  className={cn(
                    // Labels hidden on phones; the step heading below names the current step.
                    "hidden text-xs font-semibold tracking-wider uppercase sm:block",
                    active ? "text-saffron-deep" : done ? "text-navy-soft" : "text-ink-soft",
                  )}
                >
                  {s.title}
                </span>
              </div>
              {i < steps.length - 1 && (
                <span className="relative mx-2 h-0.5 min-w-4 flex-1 overflow-hidden rounded-full bg-navy/15 sm:mx-4 sm:mb-6">
                  <span
                    className="absolute inset-y-0 left-0 bg-navy-soft transition-[width] duration-500"
                    style={{ width: done ? "100%" : "0%" }}
                  />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
