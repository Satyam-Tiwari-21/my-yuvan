import "server-only";

/**
 * Server configuration, read from environment variables (.env.local locally,
 * Project Settings → Environment Variables on Vercel). See .env.example.
 */
export const env = {
  supabaseUrl: process.env.SUPABASE_URL ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  sessionSecret: process.env.SESSION_SECRET ?? "",
  /** Lets `next start` use the local database for testing a production build on this machine. */
  allowLocalDb: process.env.ALLOW_LOCAL_DB === "true",
  isProduction: process.env.NODE_ENV === "production",
};

export type BackendMode = "supabase" | "local";

/** Supabase when its keys are set; otherwise the local SQLite stand-in (development only). */
export function backendMode(): BackendMode {
  if (env.supabaseUrl && env.supabaseServiceKey) return "supabase";
  if (env.isProduction && !env.allowLocalDb) {
    throw new Error(
      "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (see docs/SETUP-SUPABASE.md).",
    );
  }
  return "local";
}

export function sessionSecret(): string {
  if (env.sessionSecret.length >= 32) return env.sessionSecret;
  if (env.isProduction) throw new Error("SESSION_SECRET must be set to at least 32 random characters.");
  // Development fallback so the admin works before .env.local exists. Never used in production.
  return "dev-only-session-secret-change-me-0123456789";
}
