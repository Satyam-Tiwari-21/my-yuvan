import { Media } from "@/components/ui/Media";
import { galleryKeys, type SignatureEvent } from "@/data/events";

/** Small 3-image collage from past editions. */
export function EventGallery({ event }: { event: SignatureEvent }) {
  const [a, b, c] = galleryKeys(event);
  return (
    <div className="relative grid auto-rows-[120px] grid-cols-2 gap-3 sm:auto-rows-[150px] sm:gap-4">
      <span aria-hidden className="absolute -top-3 -right-2 size-2.5 rounded-full bg-saffron" />
      <span aria-hidden className="absolute -bottom-3 left-1/4 size-2 rounded-full bg-saffron" />
      <figure className="group relative row-span-2 overflow-hidden rounded-3xl">
        <Media image={a} sizes="(min-width: 1024px) 25vw, 45vw" imgClassName="transition-transform duration-700 group-hover:scale-110 motion-reduce:group-hover:scale-100" />
      </figure>
      <figure className="group relative overflow-hidden rounded-3xl">
        <Media image={b} sizes="(min-width: 1024px) 25vw, 45vw" imgClassName="transition-transform duration-700 group-hover:scale-110 motion-reduce:group-hover:scale-100" />
      </figure>
      <figure className="group relative overflow-hidden rounded-3xl">
        <Media image={c} sizes="(min-width: 1024px) 25vw, 45vw" imgClassName="transition-transform duration-700 group-hover:scale-110 motion-reduce:group-hover:scale-100" />
      </figure>
    </div>
  );
}
