import { readFile } from "node:fs/promises";
import { backendMode } from "@/server/config";

/**
 * Serves gallery uploads from .data/gallery when running on the LOCAL stand-in database.
 * With Supabase, photos come straight from the public Storage bucket, so this returns 404.
 */
export async function GET(_req: Request, ctx: RouteContext<"/media/gallery/[...path]">) {
  const { path } = await ctx.params;
  let mode: string;
  try {
    mode = backendMode();
  } catch {
    mode = "none";
  }
  if (mode !== "local") return new Response("Not found", { status: 404 });

  const { localGalleryFile } = await import("@/server/db/local");
  const file = localGalleryFile(path.join("/"));
  if (!file || !/\.(jpe?g|webp)$/i.test(file)) return new Response("Not found", { status: 404 });
  try {
    const data = await readFile(file);
    return new Response(data, {
      headers: {
        "Content-Type": file.toLowerCase().endsWith(".webp") ? "image/webp" : "image/jpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
