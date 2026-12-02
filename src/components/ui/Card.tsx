import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** White card with soft shadow. `interactive` adds the hover lift. */
export function Card({
  interactive = false,
  className,
  ...props
}: { interactive?: boolean } & ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-3xl bg-white shadow-soft",
        interactive &&
          "transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:shadow-lift motion-reduce:hover:translate-y-0",
        className,
      )}
      {...props}
    />
  );
}

/** Decorative scattered dots (coral & saffron) for collage sections. */
export function Dots({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute", className)}>
      <span className="absolute top-0 left-0 size-3 rounded-full bg-saffron" />
      <span className="absolute top-6 left-8 size-2 rounded-full bg-saffron" />
      <span className="absolute top-12 left-1 size-1.5 rounded-full bg-saffron/70" />
    </div>
  );
}
