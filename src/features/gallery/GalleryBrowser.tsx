"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { PillTabs } from "@/components/ui/Pill";
import { galleryEventOptions, type PublicGalleryItem } from "@/lib/gallery";
import { compareTenureDesc } from "@/lib/tenure";
import { GalleryGrid } from "./GalleryGrid";

type Kind = "all" | "photo" | "video";

/** Keeps a filter in the address bar (?tenure=, ?event=) so a filtered gallery can be shared. */
function syncParam(name: string, value: string) {
  const url = new URL(window.location.href);
  if (value === "all") url.searchParams.delete(name);
  else url.searchParams.set(name, value);
  window.history.replaceState(null, "", url);
}

/** The /gallery page: filter by tenure, by event and by photos/videos. */
export function GalleryBrowser({ items }: { items: PublicGalleryItem[] }) {
  const params = useSearchParams();

  const tenures = [...new Set(items.map((i) => i.tenure).filter((t): t is string => t !== null))].sort(compareTenureDesc);
  const tenureFromUrl = params.get("tenure") ?? "";
  const [tenure, setTenure] = useState<string>(tenures.includes(tenureFromUrl) ? tenureFromUrl : "all");
  const inTenure = tenure === "all" ? items : items.filter((i) => i.tenure === tenure);

  // Events are offered from the whole gallery so the choice survives switching tenure.
  const withItems = galleryEventOptions.filter((o) => items.some((i) => i.eventSlug === o.slug));
  const eventFromUrl = params.get("event") ?? "";
  const [event, setEvent] = useState<string>(withItems.some((o) => o.slug === eventFromUrl) ? eventFromUrl : "all");
  const [kind, setKind] = useState<Kind>("all");

  const chooseTenure = (t: string) => {
    setTenure(t);
    syncParam("tenure", t);
  };
  const chooseEvent = (slug: string) => {
    setEvent(slug);
    syncParam("event", slug);
  };

  const byEvent = event === "all" ? inTenure : inTenure.filter((i) => i.eventSlug === event);
  const shown = kind === "all" ? byEvent : byEvent.filter((i) => i.kind === kind);
  const hasBoth = byEvent.some((i) => i.kind === "photo") && byEvent.some((i) => i.kind === "video");
  const photos = byEvent.filter((i) => i.kind === "photo").length;
  const videos = byEvent.length - photos;
  const countIn = (slug: string) => inTenure.filter((i) => i.eventSlug === slug).length;

  return (
    <div>
      <div className="flex flex-col items-center gap-4">
        {tenures.length > 1 && (
          <PillTabs
            options={[{ id: "all", label: "All tenures" }, ...tenures.map((t) => ({ id: t, label: t }))]}
            value={tenure}
            onChange={chooseTenure}
            label="Filter by tenure"
          />
        )}
        {withItems.length > 1 && (
          <PillTabs
            options={[
              { id: "all", label: "All events" },
              ...withItems.map((o) => ({ id: o.slug, label: tenure === "all" ? o.name : `${o.name} (${countIn(o.slug)})` })),
            ]}
            value={event}
            onChange={chooseEvent}
            label="Filter by event"
            className="[&>button]:px-4 [&>button]:py-1.5 [&>button]:text-xs"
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
        {tenure !== "all" && ` from ${tenure}`}
      </p>

      {shown.length === 0 ? (
        <p className="mx-auto max-w-md rounded-3xl bg-white px-6 py-10 text-center text-ink-soft shadow-soft">
          Nothing from this event in {tenure} yet.{" "}
          <button type="button" onClick={() => chooseTenure("all")} className="font-semibold text-saffron-deep underline">
            See all tenures
          </button>
        </p>
      ) : (
        /* key: start from the first page again whenever a filter changes */
        <GalleryGrid key={`${tenure}-${event}-${kind}`} items={shown} showEventNames={event === "all"} />
      )}
    </div>
  );
}
