import { MapPin, UsersRound } from "lucide-react";
import { Tag } from "@/components/ui/Pill";
import { chapters } from "@/data/chapters";

/** Chapter city cards for dark sections, plus a "Your city?" card. */
export function ChapterCards({ yourCityHref = "#chapter-form", yourCityText = "Register interest below" }: { yourCityHref?: string; yourCityText?: string }) {
  return (
    <ul className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-3" aria-label="Our chapters">
      {chapters.map((c) => (
        <li
          key={c.city}
          className="flex flex-col items-center rounded-3xl border border-saffron/30 bg-navy-soft px-6 py-6 text-center text-cream sm:rounded-t-[999px] sm:pt-10 sm:pb-7"
        >
          <MapPin className="size-6 text-saffron" aria-hidden />
          <p className="mt-3 font-display text-2xl tracking-wide uppercase">{c.city}</p>
          <p className="text-sm text-cream/70">{c.state}</p>
          <Tag tone="saffron" className="mt-4">
            {c.status === "active" ? "Active chapter" : "Forming"}
          </Tag>
        </li>
      ))}
      <li>
        <a
          href={yourCityHref}
          className="flex h-full flex-col items-center justify-center rounded-3xl border-2 border-dashed border-cream/30 px-6 py-6 text-center text-cream transition-colors hover:border-saffron hover:text-saffron sm:rounded-t-[999px] sm:pt-10 sm:pb-7"
        >
          <UsersRound className="size-6 text-saffron" aria-hidden />
          <p className="mt-3 font-display text-2xl tracking-wide uppercase">Your city?</p>
          <p className="text-sm text-cream/70">{yourCityText}</p>
        </a>
      </li>
    </ul>
  );
}
