/**
 * Cloudflare Turnstile (free bot protection) for the public forms.
 *
 * Active only when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set. One widget lives in
 * the site layout (<TurnstileHost />). Before a form is submitted, api.ts calls
 * getTurnstileToken(); usually this completes invisibly, and Cloudflare only shows
 * a small check box when it is unsure. The server verifies the token
 * (TURNSTILE_SECRET_KEY) in /api/submissions.
 */

export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
export const CONTAINER_ID = "turnstile-host";

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  execute: (widgetId: string) => void;
  reset: (widgetId: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<void> | null = null;
let widgetId: string | null = null;
let pending: ((token: string | null) => void) | null = null;

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Turnstile failed to load"));
    document.head.appendChild(s);
  });
  return scriptPromise;
}

const settle = (token: string | null) => {
  const done = pending;
  pending = null;
  done?.(token);
};

async function ensureWidget(): Promise<string | null> {
  if (widgetId) return widgetId;
  await loadScript();
  const el = document.getElementById(CONTAINER_ID);
  if (!el || !window.turnstile) return null;
  widgetId = window.turnstile.render(el, {
    sitekey: TURNSTILE_SITE_KEY,
    execution: "execute", // run only when a form is submitted
    appearance: "interaction-only", // invisible unless Cloudflare needs a click
    callback: (token: string) => settle(token),
    "error-callback": () => settle(null),
    "expired-callback": () => settle(null),
  });
  return widgetId;
}

/** Returns a fresh one-time token, or null if Turnstile is off or failed. */
export async function getTurnstileToken(): Promise<string | null> {
  if (!TURNSTILE_SITE_KEY || typeof window === "undefined") return null;
  try {
    const id = await ensureWidget();
    if (!id || !window.turnstile) return null;
    settle(null); // cancel any earlier unfinished request
    const token = await new Promise<string | null>((resolve) => {
      pending = resolve;
      window.turnstile!.reset(id); // tokens are single-use
      window.turnstile!.execute(id);
      setTimeout(() => settle(null), 30_000);
    });
    return token;
  } catch {
    return null;
  }
}
