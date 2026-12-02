import Link from "next/link";
import { Media } from "@/components/ui/Media";
import { Tag } from "@/components/ui/Pill";
import { categoryLabel, type SignatureEvent } from "@/data/events";
import { cn } from "@/lib/utils";

/** Image-led tile used in the homepage collage. */
export function EventTile({ event, className, sizes }: { event: SignatureEvent; className?: string; sizes: string }) {
  return (
    <Link
      href={`/events/${event.slug}`}
      prefetch
      className={cn(
        // Saffron border separates the dark images from the navy section behind them.
        "group relative block overflow-hidden rounded-3xl border-2 border-saffron/80 bg-navy shadow-soft transition-[border-color,box-shadow] duration-300 hover:border-saffron hover:shadow-lift",
        className,
      )}
    >
      <Media
        image={event.image}
        sizes={sizes}
        decorative
        showLabel={false}
        imgClassName="transition-transform duration-700 ease-out group-hover:scale-110 motion-reduce:group-hover:scale-100"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-[rgb(20_33_61/0.92)] via-[rgb(20_33_61/0.25)] to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
        <Tag tone="saffron" className="text-[10px]!">
          {categoryLabel(event.category)}
        </Tag>
        <h3 className="mt-2 font-display text-base leading-tight tracking-wide text-cream uppercase sm:text-lg">
          {event.name}
        </h3>
      </div>
    </Link>
  );
}
