import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { Media } from "@/components/ui/Media";
import { Tag } from "@/components/ui/Pill";
import { Container } from "@/components/ui/Section";
import { Ornament } from "@/components/ui/SectionHeader";
import { getVertical, verticals } from "@/data/verticals";
import { NotifyForm } from "@/features/contact/NotifyForm";
import { pageMetadata } from "@/lib/seo";

/**
 * Verticals without a page yet render a "Coming soon" page; live verticals
 * redirect to their real page, so old /verticals/<slug> links keep working.
 */
export function generateStaticParams() {
  return verticals.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: PageProps<"/verticals/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const v = getVertical(slug);
  if (!v || v.href) return { title: "Not found" };
  return pageMetadata({ title: `${v.title} (Coming soon)`, description: v.intro, path: `/verticals/${slug}` });
}

/** Static per slug; awaiting params up front gives unknown slugs a real 404 status. */
export const instant = false;

export default async function ComingSoonPage({ params }: PageProps<"/verticals/[slug]">) {
  const { slug } = await params;
  const vertical = getVertical(slug);
  if (!vertical) notFound();
  if (vertical.href) redirect(vertical.href);
  const Icon = vertical.icon;

  return (
    <section className="relative isolate overflow-hidden bg-teal-deep text-cream">
      <Media image="page-hero" sizes="100vw" decorative showLabel={false} className="-z-20 opacity-60" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-teal-deep/80" />
      <div aria-hidden className="absolute -right-32 -bottom-40 -z-10 size-[34rem] rounded-full border border-saffron/15" />
      <div aria-hidden className="absolute -top-24 -left-24 -z-10 size-80 rounded-full border border-saffron/15" />
      <span aria-hidden className="absolute top-[30%] left-[12%] size-2.5 rounded-full bg-coral" />
      <span aria-hidden className="absolute right-[15%] bottom-[25%] size-2 rounded-full bg-saffron" />

      <Container className="flex min-h-svh flex-col items-center justify-center py-36 text-center">
        <span className="inline-flex size-20 animate-hero-in items-center justify-center rounded-t-full rounded-b-2xl border border-saffron/40 bg-teal text-saffron">
          <Icon className="size-8" strokeWidth={1.5} aria-hidden />
        </span>
        <Tag tone="saffron" className="mt-8">
          Coming soon
        </Tag>
        <p className="mt-6 font-script text-3xl text-saffron sm:text-4xl">Something new is on its way</p>
        <h1 className="heading-display mt-3 max-w-3xl text-3xl sm:text-5xl">{vertical.title}</h1>
        <Ornament tone="dark" className="mx-auto mt-6" />
        <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/85 sm:text-lg">{vertical.intro}</p>
        <p className="mt-10 mb-4 text-sm tracking-wide text-cream/75">Be the first to know when it launches.</p>
        <NotifyForm topic={vertical.slug} topicLabel={vertical.title} />
        <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row">
          <ButtonLink href="/join" variant="outline-light" size="sm">
            Become a member meanwhile
          </ButtonLink>
          <Link href="/verticals" className="inline-flex items-center gap-1.5 text-sm text-cream/80 hover:text-saffron">
            <ArrowLeft className="size-4" aria-hidden /> All verticals
          </Link>
        </div>
      </Container>
    </section>
  );
}
