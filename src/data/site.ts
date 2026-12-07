/**
 * Site-wide content: brand lines, contact details, stats, membership pricing,
 * directors and social links. Edit values here; every page reads from this file.
 */

export type Stat = { value: number; suffix: string; label: string };

export type Director = {
  name: string;
  role: string;
  focus: string;
  image: string; // key in data/images.ts
};

export type SocialLink = {
  platform: "instagram" | "facebook" | "linkedin" | "youtube" | "whatsapp";
  label: string;
  href: string | null; // null = no link yet; the icon is hidden until one is added
};

export const site = {
  name: "My Yuvan",
  legalName: "My Yuvan House of Brands Pvt. Ltd.",
  tagline: "One trusted network. Many ways to grow.",
  secondaryLine: "Rooted in trust. Rising together.",
  closingLine: "Together, we grow the Maheshwari legacy.",
  positioning: "Not another app or association. An organised network that delivers.",
  description:
    "My Yuvan is a membership-based community network from Indore, starting with the Maheshwari community: business networking, matrimony, careers, culture and events in one trusted circle.",

  contact: {
    email: "myyuvan2026@gmail.com",
    phone: "+91 62622 88882",
    phoneHref: "+916262288882",
    whatsappHref: "https://wa.me/916262288882",
    city: "Indore, Madhya Pradesh",
  },

  /** Membership pricing (INR). Change here only; the site formats it everywhere. */
  membership: {
    joiningFee: 5000,
    annualFee: 15000,
    currency: "INR",
    benefits: [
      "A place in your city chapter, with regular member meet-ups",
      "Trusted business referrals and introductions",
      "Priority access to signature events and programmes",
      "Skill, career and family programmes across all 8 verticals",
    ],
    steps: [
      { title: "Apply", text: "Share a few details about yourself and what you are looking for." },
      { title: "Review call", text: "Our team calls you to understand your goals and answer questions." },
      { title: "Welcome to your chapter", text: "Complete membership and meet your city chapter." },
    ],
  },

  /** Current traction. Real figures supplied by the client. */
  stats: [
    { value: 320, suffix: "+", label: "Members" },
    { value: 2, suffix: "", label: "Cities: Indore & Mumbai" },
    { value: 55, suffix: "+", label: "Signature events" },
    { value: 10, suffix: "+", label: "Business sectors" },
  ] satisfies Stat[],

  directors: [
    {
      name: "Mohan Jhawar",
      role: "Director, Vision & Partnerships",
      focus: "Leads community-led growth, partnerships and long-term strategy.",
      image: "director-mohan",
    },
    {
      name: "Manisha Jhawar",
      role: "Director, Programmes & Operations",
      focus: "Leads programmes, operations and the member experience.",
      image: "director-manisha",
    },
  ] satisfies Director[],

  /** PLACEHOLDER: add real profile URLs when the client supplies them. */
  social: [
    { platform: "instagram", label: "Instagram", href: "https://www.instagram.com/maheshwari_yuvaan/" },
    { platform: "facebook", label: "Facebook", href: null },
    { platform: "linkedin", label: "LinkedIn", href: null },
    { platform: "youtube", label: "YouTube", href: "https://www.youtube.com/@maheshwariyuvaan" },
  ] satisfies SocialLink[],
} as const;

/** Figures from `stats` for use in page copy (e.g. "320+"), so the text always matches the strip. */
function figure(label: string): string {
  const s = site.stats.find((x) => x.label === label);
  if (!s) throw new Error(`No stat labelled "${label}" in site.stats`);
  return `${s.value}${s.suffix}`;
}
export const figures = {
  members: figure("Members"),
  events: figure("Signature events"),
};

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/verticals", label: "Verticals" },
  { href: "/events", label: "Events" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
  { href: "/directory", label: "Directory" },
] as const;

/** Absolute site URL, used for metadata, sitemap and Open Graph. */
/** The live address. Canonical links, the sitemap and share previews always point here. */
export const PRODUCTION_URL = "https://myyuvan.com";

/**
 * Absolute site URL for metadata, sitemap, Open Graph and admin links in staff emails.
 * NEXT_PUBLIC_SITE_URL overrides it; on Vercel (including preview deployments) it is the
 * live domain, so previews never compete with the real site in search results.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL ? PRODUCTION_URL : "http://localhost:3000");
