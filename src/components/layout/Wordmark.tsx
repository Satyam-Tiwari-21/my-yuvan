import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import logo from "../../../public/brand/my-yuvan-logo.webp";

type Tone = "light" | "dark" | "saffron";

const tones: Record<Tone, { name: string; dot: string; sub: string }> = {
  light: { name: "text-white", dot: "text-saffron", sub: "text-white/70" },
  dark: { name: "text-navy", dot: "text-saffron", sub: "text-ink-soft" },
  saffron: { name: "text-navy", dot: "text-white", sub: "text-navy/80" },
};

/** Brand lockup: the Maheshwari Yuvan emblem beside the text wordmark. */
export function Wordmark({
  tone = "light",
  compact = false,
  className,
}: {
  tone?: Tone;
  /** Smaller lockup for the sticky nav bar and mobile drawer. */
  compact?: boolean;
  className?: string;
}) {
  const t = tones[tone];
  return (
    <Link
      href="/"
      aria-label="My Yuvan, home"
      className={cn("group inline-flex items-center gap-2.5 leading-none xl:gap-3", className)}
    >
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-[0_4px_14px_-6px_rgb(20_33_61/0.45)] ring-1 ring-black/5",
          compact ? "size-11" : "size-14 xl:size-16",
        )}
      >
        <Image src={logo} alt="" priority sizes="64px" className="size-full object-contain" />
      </span>
      <span className="inline-flex flex-col">
        <span
          className={cn(
            "font-display font-bold tracking-[0.2em] whitespace-nowrap uppercase",
            compact ? "text-xl" : "text-2xl xl:text-[1.7rem]",
            t.name,
          )}
        >
          My <span className={t.dot}>·</span> Yuvan
        </span>
        <span className={cn("mt-1 text-[9px] font-semibold tracking-[0.42em] uppercase", t.sub)}>House of Brands</span>
      </span>
    </Link>
  );
}
