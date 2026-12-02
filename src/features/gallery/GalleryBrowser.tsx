"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { PillTabs } from "@/components/ui/Pill";
import { galleryEventOptions, type PublicGalleryItem } from "@/lib/gallery";
import { GalleryGrid } from "./GalleryGrid";

type Kind = "all" | "photo" | "video";

/** The /gallery page: filter by event and by photos/videos. The event filter is kept in ?event= so it can be linked. */
export function GalleryBrowser({ items }: { items: PublicGalleryItem[] }) {
  const params = useSearchParams();
  const withItems = galleryEventOptions.filter((o) => items.some((i) => i.eventSlug === o.slug));
  const fromUrl = params.get("event") ?? "";
  const [event, setEvent] = useState<string>(withItems.some((o) => o.slug === fromUrl) ? fromUrl : "all");
  const [kind, setKind] = useState<Kind>("all");

  const chooseEvent = (slug: string) => {
    setEvent(slug);
    const url = new URL(window.location.href);
    if (slug === "all") url.searchParams.delete("event");
    else url.searchParams.set("event", slug);
    window.history.replaceState(null, "", url);
  };

  const byEvent = event === "all" ? items : items.filter((i) => i.eventSlug === event);
  const shown = kind === "all" ? byEvent : byEvent.filter((i) => i.kind === kind);
  const hasBoth = byEvent.some((i) => i.kind === "photo") && byEvent.some((i) => i.kind === "video");
  const photos = byEvent.filter((i) => i.kind === "photo").length;
  const videos = byEvent.length - photos;

  return (
    <div>
      <div className="flex flex-col items-center gap-4">
        {withItems.length > 1 && (
          <PillTabs
            options={[{ id: "all", label: "All events" }, ...withItems.map((o) => ({ id: o.slug, label: o.name }))]}
            value={event}
            onChange={chooseEvent}
            label="Filter by event"
          />
        )}
        {hasBoth && (
          <PillTabs
            options={[
              { id: "all", label: "Photos & videos" },
              { id: "photo", label: `Photos (${photos})` },
              { id: "video", label: `Videos (${videos})` },
            ]}
            value={kind}
            onChange={(k) => setKind(k as Kind)}
            label="Show photos or videos"
            className="[&>button]:px-4 [&>button]:py-1.5 [&>button]:text-xs"
          />
        )}
      </div>

      <p aria-live="polite" className="mt-8 mb-6 text-center text-sm text-ink-soft">
        {shown.length} {shown.length === 1 ? "item" : "items"}
      </p>

      {/* key: start from the first page again whenever the filter changes */}
      <GalleryGrid key={`${event}-${kind}`} items={shown} showEventNames={event === "all"} />
    </div>
  );
}
