"use client";

import { CONTAINER_ID, TURNSTILE_SITE_KEY } from "@/lib/turnstile";

/**
 * Where Cloudflare shows its check box if it ever needs one (bottom-right).
 * Renders nothing when Turnstile is not configured.
 */
export function TurnstileHost() {
  if (!TURNSTILE_SITE_KEY) return null;
  return <div id={CONTAINER_ID} className="fixed right-4 bottom-4 z-[60]" />;
}
