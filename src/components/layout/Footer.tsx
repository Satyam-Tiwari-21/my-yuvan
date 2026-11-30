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
    <footer className="relative border-t border-cream/10 bg-teal-deep text-cream">
      <Container className="pt-16 pb-10 sm:pt-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Wordmark tone="light" />
            <p className="mt-6 font-display text-lg tracking-wide text-cream">{site.tagline}</p>
            <p className="mt-1 font-script text-2xl text-saffron">{site.secondaryLine}</p>
            <ul className="mt-6 flex gap-3" aria-label="Social media">
              {site.social.map((s) => (
                <li key={s.platform}>
                  {s.href ? (
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="inline-flex size-10 items-center justify-center rounded-full border border-cream/25 transition-colors hover:border-saffron hover:text-saffron"
                    >
                      <SocialIcon platform={s.platform} className="size-[18px]" />
                    </a>
                  ) : (
                    // PLACEHOLDER: no URL supplied yet; rendered as a non-link.
                    <span
                      title={`${s.label} link coming soon`}
                      className="inline-flex size-10 items-center justify-center rounded-full border border-dashed border-cream/25 text-cream/55"
                    >
                      <SocialIcon platform={s.platform} className="size-[18px]" />
                      <span className="sr-only">{s.label} (coming soon)</span>
                    </span>
                  )}
                </li>
              ))}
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
            <h2 className="text-xs font-semibold tracking-[0.25em] text-saffron uppercase">Contact</h2>
            {/* Email and phone shown as visible text (not only as links) */}
            <ul className="mt-5 space-y-4 text-sm text-cream/85">
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-saffron" aria-hidden />
                <span>
                  <span className="block text-cream/60">Email</span>
                  <a href={`mailto:${site.contact.email}`} className="break-all text-cream hover:text-saffron">
                    {site.contact.email}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-saffron" aria-hidden />
                <span>
                  <span className="block text-cream/60">Phone</span>
                  <a href={`tel:${site.contact.phoneHref}`} className="text-cream hover:text-saffron">
                    {site.contact.phone}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-saffron" aria-hidden />
                <span>
                  <span className="block text-cream/60">Based in</span>
                  <span className="text-cream">{site.contact.city}</span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 border-t border-cream/15 pt-8 text-center">
          <p className="font-script text-3xl text-saffron sm:text-4xl">{site.closingLine}</p>
          <p className="mt-6 text-xs tracking-wide text-cream/60">
            © {year} {site.legalName}. All rights reserved.
          </p>
          <p className="mt-3 flex justify-center gap-5 text-xs text-cream/70">
            <Link href="/privacy" className="hover:text-saffron">
              Privacy policy
            </Link>
            <Link href="/terms" className="hover:text-saffron">
              Terms of use
            </Link>
          </p>
        </div>
      </Container>
    </footer>
  );
}

function FooterColumn({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <h2 className="text-xs font-semibold tracking-[0.25em] text-saffron uppercase">{title}</h2>
      <ul className="mt-5 space-y-2.5 text-sm text-cream/85">{children}</ul>
    </div>
  );
}
