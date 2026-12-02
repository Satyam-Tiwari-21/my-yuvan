import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10", className)} {...props} />;
}

type Tone = "cream" | "beige" | "dark" | "white";

const tones: Record<Tone, string> = {
  cream: "bg-cream text-ink",
  beige: "bg-white bg-contours text-ink", // legacy name: white with faint contour lines
  white: "bg-white bg-contours text-ink",
  dark: "bg-navy text-white",
};

export function Section({
  tone = "cream",
  className,
  children,
  ...props
}: { tone?: Tone; children: ReactNode } & ComponentProps<"section">) {
  return (
    <section className={cn("relative py-20 sm:py-24 lg:py-32", tones[tone], className)} {...props}>
      {children}
    </section>
  );
}
