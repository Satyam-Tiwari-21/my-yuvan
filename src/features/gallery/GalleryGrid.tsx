"use client";

import { ChevronLeft, ChevronRight, ExternalLink, Play, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { SocialIcon } from "@/components/layout/SocialIcon";
import { galleryEventName, type PublicGalleryItem } from "@/lib/gallery";
import { cn } from "@/lib/utils";

const PAGE = 24;

/**
 * Masonry grid of event photos and videos with a full-screen viewer.
 * Viewer: arrow keys / swipe to move, Esc or the X to close. Videos play inside the viewer.
 */
export function GalleryGrid({
  items,
  showEventNames = true,
  pageSize = PAGE,
  compact = false,
}: {
  items: PublicGalleryItem[];
  showEventNames?: boolean;
  /** How many tiles to show before "Show more". */
  pageSize?: number;
  /** Fewer, larger columns for narrow spaces such as the event page. */
  compact?: boolean;
}) {
  const [visible, setVisible] = useState(pageSize);
  const [open, setOpen] = useState<number | null>(null);
  const shown = items.slice(0, visible);

  return (
    <>
      <ul className={cn("columns-2 gap-3 sm:gap-4", compact ? "sm:columns-3 lg:columns-2 xl:columns-3" : "sm:columns-3 lg:columns-4")}>
        {shown.map((item, i) => (
          <li key={item.id} className="mb-3 break-inside-avoid sm:mb-4">
            <Tile item={item} showEventName={showEventNames} onOpen={() => setOpen(i)} />
          </li>
        ))}
      </ul>

      {visible < items.length && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + pageSize)}
            className="rounded-full border-2 border-teal-deep px-6 py-3 text-sm font-semibold text-teal-deep hover:bg-teal-deep hover:text-cream"
          >
            Show more ({items.length - visible} left)
          </button>
        </div>
      )}

      {open !== null && (
        <Viewer items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} showEventNames={showEventNames} />
      )}
    </>
  );
}

function describe(item: PublicGalleryItem, showEventName: boolean) {
  const kind = item.kind === "photo" ? "Photo" : "Video";
  let what = showEventName ? `${kind} from ${galleryEventName(item.eventSlug)}` : kind;
  if (item.tenure) what += `, ${item.tenure}`;
  const parts = [what];
  if (item.caption) parts.push(item.caption);
  return parts.join(": ");
}

function Tile({ item, showEventName, onOpen }: { item: PublicGalleryItem; showEventName: boolean; onOpen: () => void }) {
  const label = `${describe(item, showEventName)}. Open ${item.kind === "photo" ? "larger" : "and play"}`;
  const ratio = item.kind === "photo" ? `${item.width} / ${item.height}` : item.provider === "youtube" ? "16 / 9" : "4 / 5";
  const picture = item.thumb;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={label}
      aria-haspopup="dialog"
      className="group relative block w-full overflow-hidden rounded-2xl bg-teal-deep shadow-soft"
      style={{ aspectRatio: ratio }}
    >
      {picture ? (
        <Image
          src={picture}
          alt=""
          fill
          unoptimized
          loading="lazy"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:group-hover:scale-100"
        />
      ) : (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_30%_20%,#1f4a45,#15332f_70%)] text-cream">
          <SocialIcon platform="instagram" className="size-9 text-saffron" />
          <span className="text-sm font-medium">Watch the reel</span>
        </span>
      )}

      {item.kind === "video" && (
        <span aria-hidden className="absolute inset-0 flex items-center justify-center">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-transform group-hover:scale-110">
            <Play className="ml-0.5 size-6 fill-current" />
          </span>
        </span>
      )}

      {(item.caption || showEventName || item.tenure) && (
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pt-8 pb-2.5 text-left text-xs text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          {(showEventName || item.tenure) && (
            <span className="block font-semibold text-saffron">
              {[showEventName && galleryEventName(item.eventSlug), item.tenure].filter(Boolean).join(" · ")}
            </span>
          )}
          {item.caption && <span className="line-clamp-2">{item.caption}</span>}
        </span>
      )}
    </button>
  );
}

function Viewer({
  items,
  index,
  onIndex,
  onClose,
  showEventNames,
}: {
  items: PublicGalleryItem[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  showEventNames: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const item = items[index];
  const many = items.length > 1;
  const go = useCallback((d: 1 | -1) => onIndex((index + d + items.length) % items.length), [index, items.length, onIndex]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const opener = document.activeElement as HTMLElement | null;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      opener?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const navBtn =
    "absolute top-1/2 z-10 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm hover:bg-white/20";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        // Esc: close through React state (some browsers fire "cancel" without a later "close").
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose(); // backdrop click
      }}
      aria-label={describe(item, showEventNames)}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 text-white backdrop:bg-black/80"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null || !many) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex h-full flex-col" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p className="text-sm text-white/70" aria-live="polite">
            {many && `${index + 1} / ${items.length}`}
          </p>
          <button
            type="button"
            onClick={() => onClose()}
            aria-label="Close"
            autoFocus
            className="inline-flex size-11 items-center justify-center rounded-full hover:bg-white/10"
          >
            <X className="size-6" aria-hidden />
          </button>
        </div>

        <div
          className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-20"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          {many && (
            <button type="button" onClick={() => go(-1)} aria-label="Previous" className={cn(navBtn, "left-2 sm:left-5")}>
              <ChevronLeft className="size-6" aria-hidden />
            </button>
          )}

          {item.kind === "photo" ? (
            // eslint-disable-next-line @next/next/no-img-element -- already resized on upload; keeps natural size in the viewer
            <img
              key={item.id}
              src={item.full}
              alt={item.caption || `Photo from ${galleryEventName(item.eventSlug)}`}
              width={item.width}
              height={item.height}
              className="max-h-full max-w-full rounded-lg object-contain"
            />
          ) : (
            <div
              key={item.id}
              className={cn(
                "w-full overflow-hidden rounded-lg bg-black",
                item.provider === "youtube" ? "aspect-video max-w-5xl" : "h-full max-h-[760px] max-w-[420px]",
              )}
            >
              <iframe
                src={item.embedUrl}
                title={item.caption || `Video from ${galleryEventName(item.eventSlug)}`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                className="size-full"
              />
            </div>
          )}

          {many && (
            <button type="button" onClick={() => go(1)} aria-label="Next" className={cn(navBtn, "right-2 sm:right-5")}>
              <ChevronRight className="size-6" aria-hidden />
            </button>
          )}
        </div>

        <div className="flex min-h-16 flex-wrap items-center justify-center gap-x-4 gap-y-1 px-6 py-4 text-center text-sm">
          {(showEventNames || item.tenure) && (
            <span className="font-semibold text-saffron">
              {[showEventNames && galleryEventName(item.eventSlug), item.tenure].filter(Boolean).join(" · ")}
            </span>
          )}
          {item.caption && <span className="text-white/85">{item.caption}</span>}
          {item.kind === "video" && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-white/70 underline hover:text-white"
            >
              Watch on {item.provider === "youtube" ? "YouTube" : "Instagram"} <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}
