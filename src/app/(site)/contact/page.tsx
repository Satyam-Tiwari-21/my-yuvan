import { Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { Container, Section } from "@/components/ui/Section";
import { site } from "@/data/site";
import { EnquiryForm } from "@/features/contact/EnquiryForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact Us",
  description: `Get in touch with My Yuvan about membership, sponsorship, partnerships or events. Email ${site.contact.email} or call ${site.contact.phone}.`,
  path: "/contact",
});

const channels: Array<{ icon: LucideIcon; label: string; value: string; href?: string; note?: string }> = [
  { icon: Phone, label: "Call us", value: site.contact.phone, href: `tel:${site.contact.phoneHref}` },
  { icon: MessageCircle, label: "WhatsApp", value: site.contact.phone, href: site.contact.whatsappHref, note: "Quickest for event queries" },
  { icon: Mail, label: "Email", value: site.contact.email, href: `mailto:${site.contact.email}` },
  { icon: MapPin, label: "Based in", value: site.contact.city },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        script="Get in Touch"
        title="Contact us"
        intro="Questions about membership, sponsorship, partnerships or events? We would love to hear from you."
      />
      <Section className="pt-16! sm:pt-20!">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="font-script text-3xl text-coral-strong">Reach us directly</p>
            <h2 className="heading-display mt-2 text-2xl text-teal-deep sm:text-3xl">We are here to help</h2>
            <ul className="mt-8 space-y-4">
              {channels.map((c) => {
                const Icon = c.icon;
                const body = (
                  <>
                    <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-teal-deep text-saffron">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold tracking-[0.18em] text-ink-soft uppercase">{c.label}</span>
                      {/* Visible text value, not only a link */}
                      <span className="mt-0.5 block font-medium break-words text-teal-deep">{c.value}</span>
                      {c.note && <span className="block text-xs text-ink-soft">{c.note}</span>}
                    </span>
                  </>
                );
                return (
                  <li key={c.label}>
                    {c.href ? (
                      <a
                        href={c.href}
                        {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-soft transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-lift"
                      >
                        {body}
                      </a>
                    ) : (
                      <div className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-soft">{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white p-6 shadow-lift sm:p-10">
              <p className="font-script text-3xl text-coral-strong">Write to us</p>
              <h2 className="heading-display mt-1 mb-8 text-2xl text-teal-deep sm:text-3xl">Send an enquiry</h2>
              <EnquiryForm />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
