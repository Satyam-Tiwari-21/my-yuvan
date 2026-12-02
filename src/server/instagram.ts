import "server-only";
import { createHash } from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { getStore } from "./db";

/**
 * INSTAGRAM FEED (Instagram API with Instagram Login).
 *
 * Reads the latest posts of the club's professional Instagram account. Set
 * INSTAGRAM_ACCESS_TOKEN (see docs/SETUP-INSTAGRAM.md). Instagram tokens last 60 days,
 * so the server renews the token about once a week and keeps the newest one in the
 * database (app_settings); the environment variable is only the starting token.
 *
 * Results are cached for an hour, so new posts show up on the site within about an hour.
 * When something fails, the site hides the section instead of breaking the page.
 */

const GRAPH = "https://graph.instagram.com";
const TOKEN_KEY = "instagram_access_token";
/** Renew the token when the stored copy is older than this (Instagram allows it after 24 h). */
const RENEW_AFTER_MS = 7 * 24 * 60 * 60 * 1000;
const FETCH_LIMIT = 12;

export type InstagramPost = {
  id: string;
  kind: "image" | "video" | "carousel";
  /** Picture to show (for videos, the cover frame). */
  imageUrl: string;
  caption: string;
  permalink: string;
  timestamp: string;
};

export type InstagramFeed = {
  username: string | null;
  profileUrl: string | null;
  posts: InstagramPost[];
};

type ApiMedia = {
  id: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url?: string;
  thumbnail_url?: string;
  caption?: string;
  permalink: string;
  timestamp: string;
  username?: string;
  children?: { data: { media_type: ApiMedia["media_type"]; media_url?: string; thumbnail_url?: string }[] };
};

/** Short fingerprint of the env token, so a new token pasted into the env replaces the stored one. */
const fingerprint = (token: string) => createHash("sha256").update(token).digest("hex").slice(0, 16);

type StoredToken = { token: string; source: string };

async function accessToken(): Promise<string | null> {
  const envToken = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  if (!envToken) return null;
  const source = fingerprint(envToken);

  let store: Awaited<ReturnType<typeof getStore>> | null = null;
  let stored: (StoredToken & { updatedAt: string }) | null = null;
  try {
    store = await getStore();
    const row = await store.getSetting(TOKEN_KEY);
    if (row) {
      const parsed = JSON.parse(row.value) as StoredToken;
      if (parsed.source === source) stored = { ...parsed, updatedAt: row.updatedAt };
    }
  } catch (err) {
    console.warn("[instagram] token store unavailable, using INSTAGRAM_ACCESS_TOKEN as is:", (err as Error).message);
    store = null;
  }

  const token = stored?.token ?? envToken;
  const age = stored ? Date.now() - Date.parse(stored.updatedAt) : Infinity;
  if (!store || age < RENEW_AFTER_MS) return token;

  try {
    const res = await fetch(
      `${GRAPH}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`,
    );
    const body = (await res.json()) as { access_token?: string; error?: { message?: string } };
    if (!res.ok || !body.access_token) throw new Error(body.error?.message ?? `HTTP ${res.status}`);
    await store.saveSetting(TOKEN_KEY, JSON.stringify({ token: body.access_token, source } satisfies StoredToken));
    return body.access_token;
  } catch (err) {
    // A brand-new token cannot be renewed in its first 24 hours; the current one still works.
    console.warn("[instagram] token renewal failed, using the current token:", (err as Error).message);
    return token;
  }
}

function toPost(m: ApiMedia): InstagramPost | null {
  let imageUrl: string | undefined;
  if (m.media_type === "VIDEO") imageUrl = m.thumbnail_url;
  else if (m.media_type === "CAROUSEL_ALBUM") {
    const first = m.children?.data[0];
    imageUrl = first ? (first.media_type === "VIDEO" ? first.thumbnail_url : first.media_url) : m.media_url;
  } else imageUrl = m.media_url;
  if (!imageUrl) return null; // e.g. a video Instagram has not made a cover for, or a copyright-muted reel
  return {
    id: m.id,
    kind: m.media_type === "VIDEO" ? "video" : m.media_type === "CAROUSEL_ALBUM" ? "carousel" : "image",
    imageUrl,
    caption: m.caption?.trim() ?? "",
    permalink: m.permalink,
    timestamp: m.timestamp,
  };
}

/** Latest Instagram posts, or null when Instagram is not connected or unreachable. */
export async function getInstagramFeed(): Promise<InstagramFeed | null> {
  "use cache";
  cacheTag("instagram");

  try {
    const token = await accessToken();
    if (!token) {
      cacheLife("hours");
      return null;
    }
    const fields = [
      "id",
      "media_type",
      "media_url",
      "thumbnail_url",
      "caption",
      "permalink",
      "timestamp",
      "username",
      "children{media_type,media_url,thumbnail_url}",
    ].join(",");
    const res = await fetch(
      `${GRAPH}/me/media?fields=${encodeURIComponent(fields)}&limit=${FETCH_LIMIT}&access_token=${encodeURIComponent(token)}`,
    );
    const body = (await res.json()) as { data?: ApiMedia[]; error?: { message?: string } };
    if (!res.ok || !body.data) throw new Error(body.error?.message ?? `HTTP ${res.status}`);

    const username = body.data.find((m) => m.username)?.username ?? null;
    cacheLife("hours");
    return {
      username,
      profileUrl: username ? `https://www.instagram.com/${username}/` : null,
      posts: body.data.map(toPost).filter((p): p is InstagramPost => p !== null),
    };
  } catch (err) {
    console.error("[instagram] could not load the feed:", (err as Error).message);
    cacheLife("minutes"); // try again soon rather than hiding the feed for an hour
    return null;
  }
}
