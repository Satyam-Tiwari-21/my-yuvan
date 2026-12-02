"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { getStaff, type CurrentStaff } from "@/server/auth/dal";
import { getStore } from "@/server/db";
import { GALLERY_TAG } from "@/server/gallery";
import { isGalleryEventSlug, parseVideoUrl } from "@/lib/gallery";
import { isTenureOption } from "@/lib/tenure";
import { canManageGallery } from "./access";

export type GalleryActionResult = { ok: true } | { ok: false; error: string };

/** Upload limits. The browser resizes photos before sending, so real files are far smaller. */
const MAX_FULL_BYTES = 3_500_000;
const MAX_THUMB_BYTES = 700_000;
const MAX_CAPTION = 200;

async function gate(): Promise<CurrentStaff | null> {
  const staff = await getStaff();
  return staff && canManageGallery(staff) ? staff : null;
}

function readCommon(formData: FormData) {
  const eventSlug = String(formData.get("eventSlug") ?? "");
  const caption = String(formData.get("caption") ?? "").trim().replace(/\s+/g, " ").slice(0, MAX_CAPTION);
  const tenure = String(formData.get("tenure") ?? "");
  return { eventSlug, caption, tenure };
}

const TENURE_ERROR = "Choose which tenure (year) it is from.";

/** Saving fails this way when the code is deployed before supabase/migrations/0006_gallery_tenure.sql has been run. */
function failure(err: unknown, fallback: string): GalleryActionResult {
  const message = (err as Error).message ?? "";
  console.error("[gallery]", message);
  if (/tenure/i.test(message)) {
    return { ok: false, error: "The gallery needs a database update first: an administrator must run migration 0006 in Supabase." };
  }
  return { ok: false, error: fallback };
}

/** JPEG starts FF D8 FF; WebP is RIFF....WEBP. Checked on the bytes, not the browser-supplied type. */
function sniff(bytes: Uint8Array): "image/jpeg" | "image/webp" | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (bytes.length > 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  return null;
}

async function readImage(value: FormDataEntryValue | null, maxBytes: number) {
  if (!(value instanceof Blob) || value.size === 0 || value.size > maxBytes) return null;
  const bytes = new Uint8Array(await value.arrayBuffer());
  const type = sniff(bytes);
  return type ? { bytes, type, ext: type === "image/webp" ? "webp" : "jpg" } : null;
}

const dimension = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n <= 10_000 ? n : null;
};

function changed() {
  updateTag(GALLERY_TAG); // public gallery and event pages show the change on the next visit
  revalidatePath("/admin/gallery");
}

/** One photo: a full-size and a grid-size version, both resized in the browser. */
export async function addGalleryPhoto(formData: FormData): Promise<GalleryActionResult> {
  const staff = await gate();
  if (!staff) return { ok: false, error: "You don't have access to the gallery. Sign in again." };

  const { eventSlug, caption, tenure } = readCommon(formData);
  if (!isGalleryEventSlug(eventSlug)) return { ok: false, error: "Choose which event the photo is from." };
  if (!isTenureOption(tenure, new Date())) return { ok: false, error: TENURE_ERROR };

  const full = await readImage(formData.get("full"), MAX_FULL_BYTES);
  const thumb = await readImage(formData.get("thumb"), MAX_THUMB_BYTES);
  const width = dimension(formData.get("width"));
  const height = dimension(formData.get("height"));
  if (!full || !thumb || !width || !height) {
    return { ok: false, error: "That file isn't a photo the site can use. Try a JPEG or PNG." };
  }

  const id = randomUUID();
  const folder = new Date().toISOString().slice(0, 7); // YYYY-MM
  const src = `${folder}/${id}.${full.ext}`;
  const thumbPath = `${folder}/${id}-thumb.${thumb.ext}`;

  const store = await getStore();
  try {
    await store.putGalleryFile(src, full.bytes, full.type);
    await store.putGalleryFile(thumbPath, thumb.bytes, thumb.type);
    await store.createGalleryItem({
      eventSlug,
      kind: "photo",
      src,
      thumb: thumbPath,
      caption,
      tenure,
      width,
      height,
      createdBy: staff.email,
    });
  } catch (err) {
    await store.removeGalleryFiles([src, thumbPath]).catch(() => {});
    return failure(err, "The upload didn't go through. Please try again.");
  }
  changed();
  return { ok: true };
}

/** A YouTube or Instagram video, stored as a link. */
export async function addGalleryVideo(_prev: GalleryActionResult | null, formData: FormData): Promise<GalleryActionResult> {
  const staff = await gate();
  if (!staff) return { ok: false, error: "You don't have access to the gallery. Sign in again." };

  const { eventSlug, caption, tenure } = readCommon(formData);
  if (!isGalleryEventSlug(eventSlug)) return { ok: false, error: "Choose which event the video is from." };
  if (!isTenureOption(tenure, new Date())) return { ok: false, error: TENURE_ERROR };
  const video = parseVideoUrl(String(formData.get("url") ?? ""));
  if (!video) {
    return { ok: false, error: "Paste a YouTube link (youtube.com or youtu.be) or an Instagram reel or post link." };
  }

  const store = await getStore();
  try {
    await store.createGalleryItem({
      eventSlug,
      kind: "video",
      src: video.url,
      thumb: null,
      caption,
      tenure,
      width: null,
      height: null,
      createdBy: staff.email,
    });
  } catch (err) {
    return failure(err, "The video couldn't be saved. Please try again.");
  }
  changed();
  return { ok: true };
}

/** Removes the item and, for photos, both stored files. */
export async function deleteGalleryItem(formData: FormData): Promise<GalleryActionResult> {
  const staff = await gate();
  if (!staff) return { ok: false, error: "You don't have access to the gallery. Sign in again." };

  const store = await getStore();
  const item = await store.getGalleryItem(String(formData.get("id") ?? ""));
  if (!item) return { ok: false, error: "That item was already removed." };

  await store.deleteGalleryItem(item.id);
  if (item.kind === "photo") {
    await store
      .removeGalleryFiles([item.src, item.thumb].filter((p): p is string => !!p))
      .catch((err) => console.error("[gallery] could not delete files:", (err as Error).message));
  }
  changed();
  return { ok: true };
}

/** Moves an item to another tenure (or clears it with an empty value). */
export async function setGalleryItemTenure(formData: FormData): Promise<GalleryActionResult> {
  const staff = await gate();
  if (!staff) return { ok: false, error: "You don't have access to the gallery. Sign in again." };

  const tenure = String(formData.get("tenure") ?? "");
  if (tenure !== "" && !isTenureOption(tenure, new Date())) return { ok: false, error: TENURE_ERROR };
  const store = await getStore();
  const item = await store.getGalleryItem(String(formData.get("id") ?? ""));
  if (!item) return { ok: false, error: "That item was removed." };
  try {
    await store.setGalleryTenure(item.id, tenure || null);
  } catch (err) {
    return failure(err, "The tenure couldn't be saved. Please try again.");
  }
  changed();
  return { ok: true };
}
