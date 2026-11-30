import Link from "next/link";
import { cn } from "@/lib/utils";

/** Text wordmark until the client supplies a logo file. */
export function Wordmark({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <Link
      href="/"
      aria-label="My Yuvan, home"
      className={cn("group inline-flex flex-col leading-none", className)}
    >
      <span
        className={cn(
          "font-display text-xl tracking-[0.28em] whitespace-nowrap uppercase sm:text-2xl",
          tone === "light" ? "text-cream" : "text-teal-deep",
        )}
      >
        My <span className="text-saffron">·</span> Yuvan
      </span>
      <span
        className={cn(
          "mt-1 text-[9px] font-medium tracking-[0.42em] uppercase",
          tone === "light" ? "text-cream/70" : "text-ink-soft",
        )}
      >
        House of Brands
      </span>
    </Link>
  );
}
