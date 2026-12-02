"use client";

import { CheckCircle2, ImagePlus, Link2, Loader2, Trash2, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useId, useRef, useState, useTransition } from "react";
import { galleryEventOptions } from "@/lib/gallery";
import { cn } from "@/lib/utils";
import {
  addGalleryPhoto,
  addGalleryVideo,
  deleteGalleryItem,
  setGalleryItemTenure,
  type GalleryActionResult,
} from "./actions";

const field = "block w-full rounded-xl border border-teal-deep/20 bg-white px-3 py-2.5 text-sm";
const label = "block text-sm font-semibold text-teal-deep";
const primaryBtn =
  "inline-flex items-center gap-2 rounded-full bg-coral-strong px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a93826] disabled:cursor-not-allowed disabled:opacity-50";

function EventSelect({ id, defaultValue }: { id: string; defaultValue?: string }) {
  return (
    <select id={id} name="eventSlug" required defaultValue={defaultValue ?? ""} className={field}>
      <option value="" disabled>
        Choose the event
      </option>
      {galleryEventOptions.map((o) => (
        <option key={o.slug} value={o.slug}>
          {o.name}
        </option>
      ))}
    </select>
  );
}

/** Tenures newest first; `current` is pre-selected for new uploads. */
export type TenureChoices = { options: string[]; current: string };

function TenureSelect({ id, tenures, defaultValue }: { id: string; tenures: TenureChoices; defaultValue?: string }) {
  return (
    <select id={id} name="tenure" required defaultValue={defaultValue ?? tenures.current} className={field}>
      {tenures.options.map((t) => (
        <option key={t} value={t}>
          {t}
          {t === tenures.current ? " (current)" : ""}
        </option>
      ))}
    </select>
  );
}

/* ───────────────────────── Photos ───────────────────────── */

const FULL_EDGE = 2000; // longest side of the photo shown in the viewer
const THUMB_EDGE = 720; // longest side of the grid picture

/** Resize in the browser so uploads stay small and fast (and under the server's size limit). */
async function resize(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const encode = async (edge: number, quality: number) => {
    const scale = Math.min(1, edge / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.fillStyle = "#fff"; // transparent PNGs get a white background instead of black
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bitmap, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
    if (!blob) throw new Error("encode failed");
    return { blob, w, h };
  };
  try {
    let full = await encode(FULL_EDGE, 0.85);
    if (full.blob.size > 3_000_000) full = await encode(FULL_EDGE, 0.72);
    const thumb = await encode(THUMB_EDGE, 0.8);
    return { full, thumb };
  } finally {
    bitmap.close();
  }
}

type FileStatus = { name: string; state: "waiting" | "uploading" | "done" | "error"; error?: string };

type UploadProps = { defaultEvent?: string; defaultTenure?: string; tenures: TenureChoices };

export function PhotoUploader({ defaultEvent, defaultTenure, tenures }: UploadProps) {
  const uid = useId();
  const router = useRouter();
  const [files, setFiles] = useState<FileStatus[]>([]);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const picked = (data.getAll("photos") as File[]).filter((f) => f.size > 0);
    const eventSlug = String(data.get("eventSlug") ?? "");
    const tenure = String(data.get("tenure") ?? "");
    if (!eventSlug) return setFormError("Choose which event these photos are from.");
    if (!tenure) return setFormError("Choose which tenure these photos are from.");
    if (picked.length === 0) return setFormError("Choose at least one photo.");
    setFormError(null);
    setBusy(true);
    const status: FileStatus[] = picked.map((f) => ({ name: f.name, state: "waiting" }));
    setFiles([...status]);

    for (let i = 0; i < picked.length; i++) {
      status[i] = { ...status[i], state: "uploading" };
      setFiles([...status]);
      let result: GalleryActionResult;
      try {
        const { full, thumb } = await resize(picked[i]);
        const body = new FormData();
        body.set("eventSlug", eventSlug);
        body.set("tenure", tenure);
        body.set("caption", String(data.get("caption") ?? ""));
        body.set("full", full.blob, "full.jpg");
        body.set("thumb", thumb.blob, "thumb.jpg");
        body.set("width", String(full.w));
        body.set("height", String(full.h));
        result = await addGalleryPhoto(body);
      } catch {
        result = {
          ok: false,
          error: "This browser couldn't read the file. Use a JPEG, PNG or WebP photo (iPhone: Settings → Camera → Most Compatible).",
        };
      }
      status[i] = result.ok ? { ...status[i], state: "done" } : { ...status[i], state: "error", error: result.error };
      setFiles([...status]);
    }

    setBusy(false);
    if (status.every((s) => s.state === "done")) form.reset();
    router.refresh();
  }

  const done = files.filter((f) => f.state === "done").length;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-event`} className={label}>
            Event
          </label>
          <EventSelect id={`${uid}-event`} defaultValue={defaultEvent} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-tenure`} className={label}>
            Tenure
          </label>
          <TenureSelect id={`${uid}-tenure`} tenures={tenures} defaultValue={defaultTenure} />
        </div>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${uid}-caption`} className={label}>
          Caption <span className="font-normal text-ink-soft">(optional, used for every photo in this batch)</span>
        </label>
        <input id={`${uid}-caption`} name="caption" maxLength={200} placeholder="e.g. Award Night, Indore" className={field} />
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${uid}-photos`} className={label}>
          Photos
        </label>
        <input
          id={`${uid}-photos`}
          name="photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="block w-full rounded-xl border border-dashed border-teal-deep/30 bg-white px-3 py-4 text-sm file:mr-4 file:rounded-full file:border-0 file:bg-teal-deep file:px-4 file:py-2 file:text-sm file:font-semibold file:text-cream"
        />
        <p className="text-xs text-ink-soft">
          Pick as many as you like. They are resized before uploading, so large camera photos are fine. Only add photos
          everyone in them would be happy to see on the public website.
        </p>
      </div>
      {formError && (
        <p role="alert" className="text-sm text-coral-strong">
          {formError}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className={primaryBtn}>
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ImagePlus className="size-4" aria-hidden />}
          {busy ? `Uploading ${Math.min(done + 1, files.length)} of ${files.length}…` : "Upload photos"}
        </button>
        {!busy && files.length > 0 && (
          <p className="text-sm text-ink-soft" role="status">
            {done} of {files.length} uploaded.
          </p>
        )}
      </div>
      {files.some((f) => f.state === "error") && (
        <ul className="space-y-1 text-sm">
          {files
            .filter((f) => f.state === "error")
            .map((f) => (
              <li key={f.name} className="flex items-start gap-2 text-coral-strong">
                <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>
                  <strong>{f.name}</strong>: {f.error}
                </span>
              </li>
            ))}
        </ul>
      )}
    </form>
  );
}

/* ───────────────────────── Videos ───────────────────────── */

export function VideoForm({ defaultEvent, defaultTenure, tenures }: UploadProps) {
  const uid = useId();
  const [state, action, pending] = useActionState(addGalleryVideo, null);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor={`${uid}-url`} className={label}>
          Video link
        </label>
        <input
          id={`${uid}-url`}
          name="url"
          type="url"
          required
          inputMode="url"
          placeholder="https://www.youtube.com/watch?v=… or https://www.instagram.com/reel/…"
          className={field}
        />
        <p className="text-xs text-ink-soft">
          Upload the video to the club&apos;s YouTube channel (Public or Unlisted) or Instagram first, then paste its link here.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-event`} className={label}>
            Event
          </label>
          <EventSelect id={`${uid}-event`} defaultValue={defaultEvent} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-tenure`} className={label}>
            Tenure
          </label>
          <TenureSelect id={`${uid}-tenure`} tenures={tenures} defaultValue={defaultTenure} />
        </div>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${uid}-caption`} className={label}>
          Caption <span className="font-normal text-ink-soft">(optional)</span>
        </label>
        <input id={`${uid}-caption`} name="caption" maxLength={200} placeholder="e.g. Highlights" className={field} />
      </div>
      {state && !state.ok && (
        <p role="alert" className="text-sm text-coral-strong">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={primaryBtn}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
          Add video
        </button>
        {state?.ok && !pending && (
          <p role="status" className="flex items-center gap-1.5 text-sm text-teal-deep">
            <CheckCircle2 className="size-4" aria-hidden /> Video added.
          </p>
        )}
      </div>
    </form>
  );
}

/* ───────────────────────── Delete ───────────────────────── */

export function DeleteItemButton({ id, what }: { id: string; what: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <button
        type="button"
        disabled={pending}
        aria-label={`Remove ${what}`}
        onClick={() => {
          if (!window.confirm(`Remove this ${what} from the website? This cannot be undone.`)) return;
          const fd = new FormData();
          fd.set("id", id);
          start(async () => {
            const r = await deleteGalleryItem(fd);
            setError(r.ok ? null : r.error);
          });
        }}
        className="inline-flex size-9 items-center justify-center rounded-full bg-white/95 text-coral-strong shadow-soft hover:bg-coral-strong hover:text-white disabled:opacity-50"
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Trash2 className="size-4" aria-hidden />}
      </button>
      {error && (
        <span role="alert" className="sr-only">
          {error}
        </span>
      )}
    </>
  );
}

/* ───────────────────────── Change tenure ───────────────────────── */

/** Saves as soon as a different tenure is picked. */
export function TenureEditor({ id, value, options }: { id: string; value: string | null; options: string[] }) {
  const uid = useId();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // An older item may carry a tenure that's no longer offered; keep it selectable.
  const list = value && !options.includes(value) ? [value, ...options] : options;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <label htmlFor={uid} className="sr-only">
        Tenure
      </label>
      <select
        id={uid}
        value={value ?? ""}
        disabled={pending}
        onChange={(e) => {
          const fd = new FormData();
          fd.set("id", id);
          fd.set("tenure", e.target.value);
          start(async () => {
            const r = await setGalleryItemTenure(fd);
            setError(r.ok ? null : r.error);
          });
        }}
        className={cn(
          "w-full min-w-0 rounded-lg border bg-white px-1.5 py-1 text-xs disabled:opacity-60",
          value ? "border-teal-deep/20 text-teal-deep" : "border-coral-strong/50 text-coral-strong",
        )}
      >
        <option value="">No tenure</option>
        {list.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
      {pending && <Loader2 className="size-3.5 shrink-0 animate-spin text-ink-soft" aria-hidden />}
      {error && (
        <span role="alert" className="text-xs text-coral-strong">
          {error}
        </span>
      )}
    </div>
  );
}
