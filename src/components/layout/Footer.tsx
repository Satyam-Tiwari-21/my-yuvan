import type { ReactNode } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { navLinks, site } from "@/data/site";
import { verticalHref, verticals } from "@/data/verticals";
import { memberLoginEnabled } from "@/lib/features";
import { SocialIcon } from "./SocialIcon";
import { Wordmark } from "./Wordmark";

const quickLinks = [
  ...navLinks.filter((l) => l.href !== "/"),
  { href: "/join", label: "Become a Member" },
  { href: "/resources", label: "Google Drive access" },
  ...(memberLoginEnabled ? [{ href: "/account", label: "Member login" }] : []),
];

/** Cached so prerendering does not read the clock at request time (Cache Components rule). */
async function currentYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await currentYear();
  return (
    <footer className="relative border-t-4 border-saffron bg-navy text-white">
      <Container className="pt-16 pb-10 sm:pt-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Wordmark tone="light" />
            <p className="mt-6 font-display text-xl font-bold tracking-wide text-white uppercase">{site.tagline}</p>
            <p className="mt-1 eyebrow text-saffron">{site.secondaryLine}</p>
            <ul className="mt-6 flex gap-3" aria-label="Social media">
              {/* Platforms without a link in data/site.ts are left out until one is added. */}
              {site.social.flatMap((s) =>
                s.href
                  ? [
                      <li key={s.platform}>
                        <a
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={s.label}
                          className="inline-flex size-10 items-center justify-center bg-white/10 transition-colors hover:bg-saffron hover:text-navy"
                        >
                          <SocialIcon platform={s.platform} className="size-[18px]" />
                        </a>
                      </li>,
                    ]
                  : [],
              )}
            </ul>
          </div>

          <FooterColumn title="Quick links" className="lg:col-span-2">
            {quickLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-saffron">
                  {l.label}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title="Our verticals" className="lg:col-span-3">
            {verticals.map((v) => (
              <li key={v.slug}>
                <Link href={verticalHref(v)} className="hover:text-saffron">
                  {v.title}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <div className="lg:col-span-3">
            <h2 className="font-display text-base font-bold tracking-[0.18em] text-saffron uppercase">Contact</h2>
            {/* Email and phone shown as visible text (not only as links) */}
            <ul className="mt-5 space-y-4 text-sm text-white/85">
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-saffron" aria-hidden />
                <span>
                  <span className="block text-white/60">Email</span>
                  <a href={`mailto:${site.contact.email}`} className="break-all text-white hover:text-saffron">
                    {site.contact.email}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-saffron" aria-hidden />
                <span>
                  <span className="block text-white/60">Phone</span>
                  <a href={`tel:${site.contact.phoneHref}`} className="text-white hover:text-saffron">
                    {site.contact.phone}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-saffron" aria-hidden />
                <span>
                  <span className="block text-white/60">Based in</span>
                  <span className="text-white">{site.contact.city}</span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-14 border-t border-white/15 pt-8 text-center eyebrow text-saffron">{site.closingLine}</p>
      </Container>
      <div className="bg-charcoal">
        <Container className="flex flex-col items-center justify-between gap-3 py-5 text-center text-xs text-white/70 sm:flex-row sm:text-left">
          <p className="tracking-wide">
            © {year} {site.legalName}. All rights reserved.
          </p>
          <p className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            <Link href="/privacy" className="hover:text-saffron">
              Privacy policy
            </Link>
            <Link href="/terms" className="hover:text-saffron">
              Terms of use
            </Link>
            <Link href="/refunds" className="hover:text-saffron">
              Refunds &amp; cancellation
            </Link>
          </p>
        </Container>
      </div>
    </footer>
  );
}

function FooterColumn({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <h2 className="font-display text-base font-bold tracking-[0.18em] text-saffron uppercase">{title}</h2>
      <ul className="mt-5 space-y-2.5 text-sm text-white/85">{children}</ul>
    </div>
  );
}
