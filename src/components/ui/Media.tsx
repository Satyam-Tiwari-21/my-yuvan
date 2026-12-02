import Image from "next/image";
import { getImage, isImageReady, type ImageTone } from "@/data/images";
import { cn } from "@/lib/utils";

const gradients: Record<ImageTone, string> = {
  warm: "radial-gradient(120% 90% at 20% 15%, #c47a1c 0%, #5a3a1e 38%, #14213d 100%)",
  teal: "radial-gradient(120% 90% at 75% 20%, #3a5487 0%, #22355c 40%, #0c1527 100%)",
  saffron: "radial-gradient(110% 90% at 30% 25%, #e89424 0%, #a35a08 42%, #1c1a1f 100%)",
  dusk: "radial-gradient(120% 100% at 70% 10%, #e89424 0%, #6b4a3a 35%, #14213d 85%)",
};

/** Subtle jaali-style dot pattern laid over placeholder gradients. */
const pattern =
  "radial-gradient(circle at 1px 1px, rgb(255 245 230 / 0.16) 1px, transparent 1.4px)";

type Props = {
  /** Key from data/images.ts, e.g. "hero" or "event-ypl". */
  image: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  /** Show the "Photo coming soon · file.jpg" tag on placeholders. */
  showLabel?: boolean;
  /** Where the placeholder tag sits (top-right avoids curved bottom edges). */
  labelPosition?: "bottom-left" | "top-right";
  /** Decorative images get empty alt text. */
  decorative?: boolean;
};

/**
 * Fills its (relatively positioned) parent. Renders /public/images/<key>.jpg unless
 * the key is in PENDING_IMAGES, in which case it shows a labelled on-brand placeholder.
 */
export function Media({
  image,
  sizes,
  className,
  imgClassName,
  priority,
  showLabel = true,
  labelPosition = "bottom-left",
  decorative = false,
}: Props) {
  const slot = getImage(image);
  const alt = decorative ? "" : slot.alt;

  if (isImageReady(image)) {
    return (
      <div className={cn("absolute inset-0 overflow-hidden", className)}>
        <Image
          src={slot.src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("object-cover", imgClassName)}
        />
      </div>
    );
  }

  return (
    <div
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : `${alt} (photo coming soon)`}
      aria-hidden={decorative || undefined}
      className={cn("absolute inset-0 overflow-hidden", className)}
    >
      <div
        className={cn("absolute inset-0", imgClassName)}
        style={{ backgroundImage: `${pattern}, ${gradients[slot.tone]}`, backgroundSize: "14px 14px, cover" }}
      />
      {showLabel && (
        <span
          className={cn(
            "absolute rounded-full",
            labelPosition === "top-right" ? "top-24 right-4" : "bottom-3 left-3",
          )}
        >
          <span className="block rounded-full bg-black/35 px-2.5 py-1 text-[10px] font-medium tracking-wide text-cream/90 backdrop-blur-sm">
            Photo coming soon · {slot.src.replace("/images/", "")}
          </span>
        </span>
      )}
    </div>
  );
}
