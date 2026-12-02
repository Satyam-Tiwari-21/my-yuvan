"use client";

import { Mail, Menu, Phone, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { navLinks, site } from "@/data/site";
import { memberLoginEnabled } from "@/lib/features";
import { cn } from "@/lib/utils";
import { Wordmark } from "./Wordmark";

const SCROLL_THRESHOLD = 24;

function subscribeScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}

function useScrolled() {
  return useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > SCROLL_THRESHOLD,
    () => false,
  );
}

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Sticky navbar: transparent over each page's dark hero, solid cream after scrolling.
 * Mobile menu is a native <dialog> (focus trap, Esc to close, inert background for free).
 */
export function Navbar() {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openMenu = () => {
    dialogRef.current?.showModal();
    document.documentElement.style.overflow = "hidden";
  };
  const closeMenu = () => dialogRef.current?.close();
  const onDialogClose = () => {
    document.documentElement.style.overflow = "";
  };

  const solid = scrolled;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,padding] duration-300",
        solid ? "bg-cream/95 py-3 shadow-[0_6px_24px_-12px_rgb(21_51_47/0.35)] backdrop-blur-md" : "bg-transparent py-5",
      )}
    >
      <nav aria-label="Main" className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-8 xl:gap-6 xl:px-10">
        <Wordmark tone={solid ? "dark" : "light"} />

        <ul className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => {
            const active = isActive(pathname, l.href);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-3 py-2 text-sm whitespace-nowrap xl:px-4 font-medium tracking-wide transition-colors",
                    solid ? "text-teal-deep hover:text-coral-strong" : "text-cream/90 hover:text-saffron",
                    active &&
                      "after:absolute after:inset-x-3 xl:after:inset-x-4 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-coral",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          {memberLoginEnabled && (
          <Link
            href="/account"
            aria-label="Member login"
            className={cn(
              "hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium md:inline-flex",
              solid ? "text-teal-deep hover:text-coral-strong" : "text-cream/90 hover:text-saffron",
            )}
          >
            <UserRound className="size-4" aria-hidden /> Login
          </Link>
          )}
          <div className="hidden sm:block">
            <ButtonLink href="/join" size="sm">
              Join Now
            </ButtonLink>
          </div>
          <button
            type="button"
            onClick={openMenu}
            aria-label="Open menu"
            aria-haspopup="dialog"
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-full lg:hidden",
              solid ? "text-teal-deep hover:bg-teal-deep/10" : "text-cream hover:bg-cream/10",
            )}
          >
            <Menu className="size-6" aria-hidden />
          </button>
        </div>
      </nav>

      <dialog
        ref={dialogRef}
        onClose={onDialogClose}
        onCancel={onDialogClose} // Esc: some browsers fire "cancel" without a later "close"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeMenu(); // backdrop click
        }}
        aria-label="Menu"
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(22rem,88vw)] max-w-none bg-teal-deep p-0 text-cream shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm open:animate-drawer-in"
      >
        <div className="flex h-full flex-col px-7 py-6">
          <div className="flex items-center justify-between">
            <Wordmark tone="light" />
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              className="inline-flex size-11 items-center justify-center rounded-full text-cream hover:bg-cream/10"
            >
              <X className="size-6" aria-hidden />
            </button>
          </div>

          <ul className="mt-12 space-y-1">
            {navLinks.map((l) => {
              const active = isActive(pathname, l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={closeMenu}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3 py-3 font-display text-xl tracking-[0.14em] uppercase transition-colors hover:bg-cream/5",
                      active ? "text-saffron" : "text-cream",
                    )}
                  >
                    {l.label}
                    {active && <span aria-hidden className="size-1.5 rounded-full bg-coral" />}
                  </Link>
                </li>
              );
            })}
          </ul>

          <ButtonLink href="/join" onClick={closeMenu} size="lg" className="mt-8 w-full">
            Join My Yuvan
          </ButtonLink>
          {memberLoginEnabled && (
            <ButtonLink href="/account" onClick={closeMenu} size="lg" variant="outline-light" className="mt-3 w-full">
              <UserRound className="size-4" aria-hidden /> Member login
            </ButtonLink>
          )}

          <div className="mt-auto space-y-3 border-t border-cream/15 pt-6 text-sm text-cream/85">
            <p className="font-script text-2xl text-saffron">{site.secondaryLine}</p>
            <a href={`tel:${site.contact.phoneHref}`} className="flex items-center gap-2.5 hover:text-saffron">
              <Phone className="size-4" aria-hidden /> {site.contact.phone}
            </a>
            <a href={`mailto:${site.contact.email}`} className="flex items-center gap-2.5 break-all hover:text-saffron">
              <Mail className="size-4 shrink-0" aria-hidden /> {site.contact.email}
            </a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
