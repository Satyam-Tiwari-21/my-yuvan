import "server-only";
import { backendMode } from "../config";
import type { Store } from "./types";

/**
 * Returns the active store. The local SQLite module is only loaded when it is
 * actually used, so production (Supabase) never touches `node:sqlite`.
 */
export async function getStore(): Promise<Store> {
  if (backendMode() === "supabase") {
    const { supabaseStore } = await import("./supabase");
    return supabaseStore;
  }
  const { localStore } = await import("./local");
  return localStore;
}

export type { Store } from "./types";
