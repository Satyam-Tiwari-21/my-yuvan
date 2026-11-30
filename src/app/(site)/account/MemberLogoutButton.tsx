"use client";

import { LogOut } from "lucide-react";
import { useTransition } from "react";
import { memberLogout } from "./actions";

/** Logs out, then does a full page load so no member data stays cached in the tab. */
export function MemberLogoutButton() {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await memberLogout();
          window.location.replace("/account/login");
        })
      }
      className="inline-flex items-center gap-2 rounded-full border border-cream/40 px-4 py-2 text-sm text-cream hover:border-saffron hover:text-saffron disabled:opacity-60"
    >
      <LogOut className="size-4" aria-hidden /> {pending ? "Logging out…" : "Log out"}
    </button>
  );
}
