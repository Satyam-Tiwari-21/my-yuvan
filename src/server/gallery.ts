import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { parseVideoUrl, type PublicGalleryItem } from "@/lib/gallery";
import { compareTenureDesc } from "@/lib/tenure";
import { getStore } from "./db";

/** Cache tag for everything the public gallery shows; admin changes expire it. */
export const GALLERY_TAG = "gallery";

/**
 * Every published photo and video with public URLs: newest tenure first, newest upload first
 * within a tenure, items without a tenure last.
 * Cached until staff add or remove something in /admin/gallery (updateTag).
 */
export async function getGallery(): Promise<PublicGalleryItem[]> {
  "use cache";
  cacheTag(GALLERY_TAG);

  try {
    const store = await getStore();
    const rows = await store.listGalleryItems();
    cacheLife("days");
    const items: PublicGalleryItem[] = [];
    for (const r of rows) {
      if (r.kind === "photo") {
        if (!r.thumb || !r.width || !r.height) continue;
        items.push({
          id: r.id,
          eventSlug: r.eventSlug,
          kind: "photo",
          caption: r.caption,
          tenure: r.tenure,
          full: store.galleryFileUrl(r.src),
          thumb: store.galleryFileUrl(r.thumb),
          width: r.width,
          height: r.height,
        });
      } else {
        const v = parseVideoUrl(r.src);
        if (!v) continue;
        items.push({
          id: r.id,
          eventSlug: r.eventSlug,
          kind: "video",
          caption: r.caption,
          tenure: r.tenure,
          provider: v.provider,
          url: v.url,
          embedUrl: v.embedUrl,
          thumb: v.thumb,
        });
      }
    }
    // Array sort is stable, so the store's newest-first order is kept within each tenure.
    return items.sort((a, b) => compareTenureDesc(a.tenure, b.tenure));
  } catch (err) {
    console.error("[gallery] could not load:", (err as Error).message);
    cacheLife("minutes");
    return [];
  }
}

export async function getEventGallery(slug: string): Promise<PublicGalleryItem[]> {
  return (await getGallery()).filter((i) => i.eventSlug === slug);
}
