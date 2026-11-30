import { cn } from "@/lib/utils";

/**
 * Soft curved edge for full-width image bands. Place inside a `relative` band;
 * it paints the neighbouring section's colour so the band edge looks concave.
 */
export function Curve({
  position,
  className = "text-cream",
}: {
  position: "top" | "bottom";
  /** Text colour class = fill colour (e.g. "text-cream", "text-beige"). */
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className={cn(
        "pointer-events-none absolute inset-x-0 z-10 h-8 w-full fill-current sm:h-12 lg:h-16",
        position === "top" ? "top-0" : "bottom-0 rotate-180",
        className,
      )}
    >
      <path d="M0 0H1440V0C1100 64 340 64 0 0Z" />
    </svg>
  );
}
