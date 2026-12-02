import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getStaff } from "@/server/auth/dal";
import { canManageGallery } from "./gallery/access";
import { LogoutButton } from "./LogoutButton";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | My Yuvan Admin" },
  robots: { index: false, follow: false },
};

/** Staff-only area: its own minimal chrome, no public navbar or footer. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-svh flex-col bg-cream">
      <header className="bg-teal-deep text-cream">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href="/admin" className="flex items-baseline gap-3">
            <span className="font-display text-lg tracking-[0.25em] uppercase">My · Yuvan</span>
            <span className="rounded-full bg-saffron px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-teal-deep uppercase">
              Admin
            </span>
          </Link>
          <Suspense fallback={null}>
            <StaffMenu />
          </Suspense>
        </div>
      </header>
      <div className="flex-1">{children}</div>
      <footer className="px-5 py-6 text-center text-xs text-ink-soft">
        Staff only. Submissions contain personal data: handle them in line with the{" "}
        <Link href="/privacy" className="underline hover:text-coral-strong">
          privacy policy
        </Link>
        .
      </footer>
    </div>
  );
}

async function StaffMenu() {
  const staff = await getStaff();
  if (!staff) return null;
  return (
    <div className="flex items-center gap-4 text-sm">
      <nav aria-label="Admin sections" className="flex items-center gap-3">
        <Link href="/admin" className="text-cream/90 hover:text-saffron">
          Inbox
        </Link>
        {canManageGallery(staff) && (
          <Link href="/admin/gallery" className="text-cream/90 hover:text-saffron">
            Gallery
          </Link>
        )}
      </nav>
      <span className="hidden text-cream/80 md:inline">
        {staff.name} <span className="text-cream/50">· {staff.roles.join(", ")}</span>
      </span>
      <LogoutButton />
    </div>
  );
}
