import "server-only";

/**
 * The one Google Drive link emailed to people verified through /directory (DRIVE_ACCESS_URL),
 * or null if it is missing or not an https Google Drive / Docs link.
 * Staff cannot change it from the admin, so people only ever receive this file.
 */
export function driveAccessLink(): string | null {
  const raw = process.env.DRIVE_ACCESS_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const okHost = url.hostname === "drive.google.com" || url.hostname === "docs.google.com";
    return url.protocol === "https:" && okHost ? url.toString() : null;
  } catch {
    return null;
  }
}
