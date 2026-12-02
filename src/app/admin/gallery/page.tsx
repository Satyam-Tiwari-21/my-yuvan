import { ExternalLink, Play } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { cn } from "@/lib/utils";
import { galleryEventName, galleryEventOptions, parseVideoUrl } from "@/lib/gallery";
import { compareTenureDesc, tenureFor, tenureOptions } from "@/lib/tenure";
import { requireStaff } from "@/server/auth/dal";
import { getStore } from "@/server/db";
import type { GalleryItem } from "@/server/db/types";
import { canManageGallery } from "./access";
import { DeleteItemButton, PhotoUploader, TenureEditor, VideoForm, type TenureChoices } from "./GalleryForms";

export const metadata: Metadata = { title: "Gallery" };

export default function AdminGalleryPage({ searchParams }: PageProps<"/admin/gallery">) {
  return (
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
      <Suspense fallback={<p className="text-ink-soft">Loading gallery…</p>}>
        <GalleryAdmin searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

const card = "rounded-3xl bg-white p-6 shadow-soft sm:p-8";

async function GalleryAdmin({ searchParams }: { searchParams: PageProps<"/admin/gallery">["searchParams"] }) {
  const staff = await requireStaff();
  if (!canManageGallery(staff)) {
    return (
      <div className={card}>
        <h1 className="heading-display text-2xl text-teal-deep">Gallery</h1>
        <p className="mt-3 text-ink-soft">
          Only administrators and the events team can manage the gallery. Ask an administrator to add the Events role to
          your account.
        </p>
      </div>
    );
  }

  const sp = await searchParams;
  const eventParam = typeof sp.event === "string" ? sp.event : "";
  const tenureParam = typeof sp.tenure === "string" ? sp.tenure : "";
  const now = new Date();
  const tenures: TenureChoices = { options: tenureOptions(now), current: tenureFor(now) };
  const store = await getStore();
  let all: GalleryItem[];
  try {
    all = await store.listGalleryItems();
  } catch (err) {
    console.error("[gallery] admin could not load items:", (err as Error).message);
    return <SetupNeeded />;
  }
  const selected = galleryEventOptions.some((o) => o.slug === eventParam) ? eventParam : "";
  // "none" lists items that still need a tenure.
  const selectedTenure = tenureParam === "none" || tenures.options.includes(tenureParam) ? tenureParam : "";
  const tenureMatches = (i: GalleryItem) =>
    !selectedTenure || (selectedTenure === "none" ? i.tenure === null : i.tenure === selectedTenure);

  // Each row of filters counts within the other row's choice, so the numbers match what a click shows.
  const eventCounts = new Map<string, number>();
  for (const i of all.filter(tenureMatches)) eventCounts.set(i.eventSlug, (eventCounts.get(i.eventSlug) ?? 0) + 1);
  const inEvent = selected ? all.filter((i) => i.eventSlug === selected) : all;
  const tenureCounts = new Map<string, number>();
  for (const i of inEvent) tenureCounts.set(i.tenure ?? "none", (tenureCounts.get(i.tenure ?? "none") ?? 0) + 1);
  const tenureFilters = [...tenureCounts.keys()].filter((t) => t !== "none").sort(compareTenureDesc);

  const shown = inEvent.filter(tenureMatches).sort((a, b) => compareTenureDesc(a.tenure, b.tenure));
  const href = (event: string, tenure: string) => {
    const q = new URLSearchParams();
    if (event) q.set("event", event);
    if (tenure) q.set("tenure", tenure);
    const qs = q.toString();
    return qs ? `/admin/gallery?${qs}` : "/admin/gallery";
  };
  const missingTenure = all.filter((i) => i.tenure === null).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="text-sm text-ink-soft hover:text-coral-strong">
            ← Inbox
          </Link>
          <h1 className="heading-display mt-1 text-3xl text-teal-deep">Gallery</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {all.length} item{all.length === 1 ? "" : "s"} on the website. New uploads appear on{" "}
            <Link href="/gallery" target="_blank" className="underline hover:text-coral-strong">
              /gallery
            </Link>{" "}
            and the event&apos;s page straight away.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="add-photos" className={card}>
          <h2 id="add-photos" className="heading-display text-xl text-teal-deep">
            Add photos
          </h2>
          <div className="mt-5">
            <PhotoUploader defaultEvent={selected || undefined} defaultTenure={tenures.options.includes(selectedTenure) ? selectedTenure : undefined} tenures={tenures} />
          </div>
        </section>
        <section aria-labelledby="add-video" className={card}>
          <h2 id="add-video" className="heading-display text-xl text-teal-deep">
            Add a video
          </h2>
          <div className="mt-5">
            <VideoForm defaultEvent={selected || undefined} defaultTenure={tenures.options.includes(selectedTenure) ? selectedTenure : undefined} tenures={tenures} />
          </div>
        </section>
      </div>

      <section aria-labelledby="on-site" className="space-y-5">
        <h2 id="on-site" className="heading-display text-xl text-teal-deep">
          On the website
        </h2>
        {missingTenure > 0 && (
          <p className="rounded-2xl bg-saffron/15 px-4 py-3 text-sm text-teal-deep">
            {missingTenure} item{missingTenure === 1 ? " has" : "s have"} no tenure yet.{" "}
            <Link href={href("", "none")} className="font-semibold underline hover:text-coral-strong">
              Show them
            </Link>{" "}
            and pick a tenure under each one.
          </p>
        )}
        <nav aria-label="Filter by event" className="flex flex-wrap gap-2">
          <FilterLink href={href("", selectedTenure)} active={!selected} label="All events" count={all.filter(tenureMatches).length} />
          {galleryEventOptions
            .filter((o) => eventCounts.has(o.slug) || o.slug === selected)
            .map((o) => (
              <FilterLink
                key={o.slug}
                href={href(o.slug, selectedTenure)}
                active={selected === o.slug}
                label={o.name}
                count={eventCounts.get(o.slug) ?? 0}
              />
            ))}
        </nav>
        {(tenureFilters.length > 0 || selectedTenure) && (
          <nav aria-label="Filter by tenure" className="flex flex-wrap gap-2">
            <FilterLink href={href(selected, "")} active={!selectedTenure} label="All tenures" count={inEvent.length} />
            {tenureFilters.map((t) => (
              <FilterLink key={t} href={href(selected, t)} active={selectedTenure === t} label={t} count={tenureCounts.get(t) ?? 0} />
            ))}
            {(tenureCounts.has("none") || selectedTenure === "none") && (
              <FilterLink
                href={href(selected, "none")}
                active={selectedTenure === "none"}
                label="No tenure"
                count={tenureCounts.get("none") ?? 0}
              />
            )}
          </nav>
        )}

        {shown.length === 0 ? (
          <p className="rounded-3xl bg-white px-6 py-10 text-center text-ink-soft shadow-soft">
            Nothing here yet. Add photos or a video above.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {shown.map((item) => (
              <AdminTile
                key={item.id}
                item={item}
                url={item.kind === "photo" && item.thumb ? store.galleryFileUrl(item.thumb) : null}
                tenures={tenures.options}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/** Shown when the gallery table can't be read, almost always because migration 0005 hasn't been run. */
function SetupNeeded() {
  return (
    <div className={card}>
      <Link href="/admin" className="text-sm text-ink-soft hover:text-coral-strong">
        ← Inbox
      </Link>
      <h1 className="heading-display mt-1 text-2xl text-teal-deep">Gallery isn&apos;t set up yet</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">
        The website couldn&apos;t reach the gallery in the database. If this is a new setup, an administrator needs to run{" "}
        <code className="rounded bg-beige px-1.5 py-0.5 text-sm text-teal-deep">supabase/migrations/0005_gallery.sql</code> once
        in Supabase (Dashboard → SQL Editor → paste → Run), in the same project the website uses. Then reload this page.
      </p>
      <p className="mt-3 max-w-2xl text-sm text-ink-soft">
        If it was already set up, this is a temporary connection problem: try again in a minute.
      </p>
    </div>
  );
}

function FilterLink({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm",
        active ? "border-teal-deep bg-teal-deep text-cream" : "border-teal-deep/20 bg-white text-teal-deep hover:border-teal-deep",
      )}
    >
      {label} <span className={active ? "text-cream/70" : "text-ink-soft"}>{count}</span>
    </Link>
  );
}

function AdminTile({ item, url, tenures }: { item: GalleryItem; url: string | null; tenures: string[] }) {
  const video = item.kind === "video" ? parseVideoUrl(item.src) : null;
  const picture = url ?? video?.thumb ?? null;
  const what = item.kind === "photo" ? "photo" : "video";
  return (
    <li className="overflow-hidden rounded-2xl bg-white shadow-soft">
      <div className="relative aspect-square bg-teal-deep">
        {picture ? (
          <Image src={picture} alt="" fill unoptimized sizes="240px" className="object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-sm text-cream/80">Instagram video</span>
        )}
        {item.kind === "video" && (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">
            <Play className="size-3 fill-current" aria-hidden /> Video
          </span>
        )}
        <div className="absolute top-2 right-2">
          <DeleteItemButton id={item.id} what={what} />
        </div>
      </div>
      <div className="space-y-1 px-3 py-2.5 text-xs">
        <p className="truncate font-semibold text-teal-deep">{galleryEventName(item.eventSlug)}</p>
        <TenureEditor id={item.id} value={item.tenure} options={tenures} />
        {item.caption && <p className="truncate text-ink-soft">{item.caption}</p>}
        {video && (
          <a href={video.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-ink-soft underline">
            Open link <ExternalLink className="size-3" aria-hidden />
          </a>
        )}
      </div>
    </li>
  );
}
