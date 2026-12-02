/**
 * Event gallery helpers shared by the public pages, the admin and the server.
 * Photos are uploaded in /admin/gallery; videos are YouTube or Instagram links.
 */
import { events } from "@/data/events";

/** Event slug for photos and videos that don't belong to one signature event. */
export const GENERAL_SLUG = "general";

export const galleryEventOptions = [
  ...events.map((e) => ({ slug: e.slug, name: e.name })),
  { slug: GENERAL_SLUG, name: "Other moments" },
];

export function galleryEventName(slug: string): string {
  return galleryEventOptions.find((o) => o.slug === slug)?.name ?? "Other moments";
}

export const isGalleryEventSlug = (slug: string) => galleryEventOptions.some((o) => o.slug === slug);

export type PublicGalleryPhoto = {
  id: string;
  eventSlug: string;
  kind: "photo";
  caption: string;
  /** e.g. "2023-2024"; null when staff haven't set one. */
  tenure: string | null;
  full: string;
  thumb: string;
  width: number;
  height: number;
};

export type PublicGalleryVideo = {
  id: string;
  eventSlug: string;
  kind: "video";
  caption: string;
  tenure: string | null;
  provider: VideoLink["provider"];
  /** The original link, for "watch on YouTube/Instagram". */
  url: string;
  embedUrl: string;
  /** Cover picture, when the provider offers one without an API (YouTube). */
  thumb: string | null;
};

export type PublicGalleryItem = PublicGalleryPhoto | PublicGalleryVideo;

export type VideoLink =
  | { provider: "youtube"; id: string; url: string; embedUrl: string; thumb: string }
  | { provider: "instagram"; id: string; url: string; embedUrl: string; thumb: null };

/**
 * Understands the usual YouTube and Instagram links:
 * youtube.com/watch?v=…, youtu.be/…, youtube.com/shorts/…, youtube.com/live/…, youtube.com/embed/…,
 * instagram.com/reel/…, instagram.com/p/…, instagram.com/tv/…. Returns null for anything else.
 */
export function parseVideoUrl(raw: string): VideoLink | null {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.replace(/^(www\.|m\.)/, "");
  const parts = u.pathname.split("/").filter(Boolean);

  let yt: string | null = null;
  if (host === "youtu.be") yt = parts[0] ?? null;
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (parts[0] === "watch") yt = u.searchParams.get("v");
    else if (["shorts", "live", "embed"].includes(parts[0] ?? "")) yt = parts[1] ?? null;
  }
  if (yt && /^[A-Za-z0-9_-]{11}$/.test(yt)) {
    return {
      provider: "youtube",
      id: yt,
      url: `https://www.youtube.com/watch?v=${yt}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`,
      thumb: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`,
    };
  }

  if (host === "instagram.com" && ["reel", "reels", "p", "tv"].includes(parts[0] ?? "")) {
    const code = parts[1];
    if (code && /^[A-Za-z0-9_-]{5,40}$/.test(code)) {
      const type = parts[0] === "p" ? "p" : "reel";
      return {
        provider: "instagram",
        id: code,
        url: `https://www.instagram.com/${type}/${code}/`,
        embedUrl: `https://www.instagram.com/${type}/${code}/embed`,
        thumb: null,
      };
    }
  }
  return null;
}
