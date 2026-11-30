"use client";

import { useTransition } from "react";
import { logout } from "./actions";

/**
 * Signs out, then does a full page load to the login page. A full load (not a
 * client-side navigation) wipes every page the browser had cached in memory,
 * so the next person on a shared computer cannot see the previous person's data.
 */
export function LogoutButton() {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await logout();
          window.location.replace("/admin/login");
        })
      }
      className="rounded-full border border-cream/40 px-4 py-1.5 hover:border-saffron hover:text-saffron disabled:opacity-60"
    >
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
