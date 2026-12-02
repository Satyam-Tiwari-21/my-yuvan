"use client";

import { Mail, Menu, Phone, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { navLinks, site } from "@/data/site";
import { memberLoginEnabled } from "@/lib/features";
import { cn } from "@/lib/utils";
import { SocialIcon } from "./SocialIcon";
import { Wordmark } from "./Wordmark";

/** Roughly the height of the white top bar: past this, the saffron bar shows the logo. */
const SCROLL_THRESHOLD = 96;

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

const socials = site.social.filter((s) => s.href);

/**
 * Two-layer header: a white brand bar (logo, tagline, contact; desktop only) that scrolls
 * away, and a saffron nav bar that sticks to the top. Navy text on saffron = 6.8:1.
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

  return (
    <>
      <div className="hidden border-b border-navy/10 bg-white lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-8 py-4 xl:px-10">
          <Wordmark tone="dark" />
          <p className="font-display text-xl font-bold tracking-wide text-navy uppercase xl:text-2xl">
            <span className="border-b-[3px] border-saffron pb-1">{site.secondaryLine}</span>
          </p>
          <div className="flex items-center gap-4 text-sm text-navy">
            <ul className="flex items-center gap-1.5">
              {socials.map((s) => (
                <li key={s.platform}>
                  <a
                    href={s.href!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="inline-flex size-9 items-center justify-center bg-navy text-white transition-colors hover:bg-saffron hover:text-navy"
                  >
                    <SocialIcon platform={s.platform} className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
            <a href={`mailto:${site.contact.email}`} className="hidden items-center gap-2 font-medium hover:text-saffron-deep xl:inline-flex">
              <Mail className="size-4 text-saffron-deep" aria-hidden /> {site.contact.email}
            </a>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-50 bg-saffron shadow-[0_6px_20px_-12px_rgb(20_33_61/0.5)]">
        <nav aria-label="Main" className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-5 py-2 sm:px-8 xl:px-10">
          <Wordmark tone="saffron" className={cn("lg:hidden", scrolled && "lg:inline-flex")} compact />

          <ul className={cn("hidden items-center lg:flex", !scrolled && "lg:-ml-4")}>
            {navLinks.map((l) => {
              const active = isActive(pathname, l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative block px-4 py-3 font-display text-base font-bold tracking-[0.08em] whitespace-nowrap text-navy uppercase transition-colors hover:bg-navy/10 xl:px-5",
                      active && "bg-navy text-white hover:bg-navy",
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
                className="hidden items-center gap-1.5 px-3 py-2 text-sm font-semibold text-navy hover:underline md:inline-flex"
              >
                <UserRound className="size-4" aria-hidden /> Login
              </Link>
            )}
            <div className="hidden sm:block">
              <ButtonLink href="/join" size="sm" variant="navy">
                Join Now
              </ButtonLink>
            </div>
            <button
              type="button"
              onClick={openMenu}
              aria-label="Open menu"
              aria-haspopup="dialog"
              className="inline-flex size-11 items-center justify-center text-navy hover:bg-navy/10 lg:hidden"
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
          className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(22rem,88vw)] max-w-none bg-navy p-0 text-white shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm open:animate-drawer-in"
        >
          <div className="flex h-full flex-col px-7 py-6">
            <div className="flex items-center justify-between">
              <Wordmark tone="light" compact />
              <button
                type="button"
                onClick={closeMenu}
                aria-label="Close menu"
                className="inline-flex size-11 items-center justify-center text-white hover:bg-white/10"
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
                        "flex items-center justify-between border-l-4 px-3 py-3 font-display text-2xl font-bold tracking-[0.08em] uppercase transition-colors hover:bg-white/5",
                        active ? "border-saffron text-saffron" : "border-transparent text-white",
                      )}
                    >
                      {l.label}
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

            <div className="mt-auto space-y-3 border-t border-white/15 pt-6 text-sm text-white/85">
              <p className="eyebrow text-saffron">{site.secondaryLine}</p>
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
    </>
  );
}
