import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import logo from "../../../public/brand/my-yuvan-logo.webp";

/** Brand lockup: the Maheshwari Yuvan emblem beside the text wordmark. */
export function Wordmark({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <Link
      href="/"
      aria-label="My Yuvan, home"
      className={cn("group inline-flex items-center gap-2.5 leading-none xl:gap-3", className)}
    >
      <span className="inline-flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-[0_4px_14px_-6px_rgb(21_51_47/0.45)] ring-1 ring-black/5 sm:size-14">
        <Image src={logo} alt="" priority sizes="56px" className="size-full object-contain" />
      </span>
      <span className="inline-flex flex-col">
        <span
          className={cn(
            "font-display text-xl tracking-[0.28em] whitespace-nowrap uppercase sm:text-2xl lg:tracking-[0.2em] xl:tracking-[0.28em]",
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
      </span>
    </Link>
  );
}
