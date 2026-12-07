import { CheckCircle2, FolderOpen, MailCheck, UserCheck } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { Container, Section } from "@/components/ui/Section";
import { DriveAccessForm } from "@/features/driveAccess/DriveAccessForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Request Google Drive Access",
  description:
    "Request access to the My Yuvan Google Drive. Share a few details; once our team verifies you, the link is emailed to you.",
  path: "/resources",
});

const steps = [
  { icon: FolderOpen, title: "Send your details", text: "Fill in the short form with the email you want the link on." },
  { icon: UserCheck, title: "We verify you", text: "Our team checks your details, and may call you to confirm." },
  { icon: MailCheck, title: "Get the link", text: "Once verified, the Google Drive link arrives in your inbox." },
];

export default function ResourcesPage() {
  return (
    <>
      <PageHero
        script="Directory"
        title="Google Drive access"
        intro="New to My Yuvan? Request access to our shared Google Drive. Tell us a little about yourself and, once our team has verified you, we will email you the link."
      />
      <Section className="pt-16! sm:pt-20!">
        <Container className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-5">
            <p className="eyebrow text-saffron-deep">How it works</p>
            <h2 className="heading-display mt-1 text-2xl text-navy sm:text-3xl">Three simple steps</h2>
            <ol className="mt-8 space-y-6">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-saffron/15 text-saffron-deep">
                    <s.icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-semibold text-navy">
                      <span className="text-saffron-deep">0{i + 1}.</span> {s.title}
                    </h3>
                    <p className="mt-1 text-sm text-ink-soft">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-8 flex items-start gap-2 rounded-2xl bg-cream px-4 py-3 text-sm text-ink">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-saffron-deep" aria-hidden />
              The link is sent only to the email address you give here, so please double-check it.
            </p>
          </div>
          <div className="min-w-0 lg:col-span-7">
            <div id="request" className="rounded-3xl bg-white p-6 shadow-lift sm:p-10">
              <p className="eyebrow text-saffron-deep">Request access</p>
              <h2 className="heading-display mt-1 mb-8 text-2xl text-navy sm:text-3xl">Your details</h2>
              <DriveAccessForm />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
