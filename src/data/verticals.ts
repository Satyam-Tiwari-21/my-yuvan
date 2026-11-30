import {
  Calendar,
  Gem,
  GraduationCap,
  HandHeart,
  Handshake,
  HeartHandshake,
  PartyPopper,
  Users,
  type LucideIcon,
} from "lucide-react";

export type Vertical = {
  slug: string;
  title: string;
  /** One-line value statement shown on cards. */
  value: string;
  /** Longer line for the vertical's own page. */
  intro: string;
  icon: LucideIcon;
  /** Where the card links. null = no page yet → /verticals/[slug] "Coming soon" page with a notify form. */
  href: string | null;
};

export const verticals: Vertical[] = [
  {
    slug: "matrimony",
    title: "Matrimony & Matchmaking",
    value: "Trusted, family-first introductions within the community.",
    intro:
      "Verified, family-led matchmaking for the Maheshwari community, built on the same trust as every other My Yuvan introduction.",
    icon: HeartHandshake,
    href: "/matrimony",
  },
  {
    slug: "business-networking",
    title: "Business Networking",
    value: "Referrals, partners and new markets through people you trust.",
    intro:
      "A business directory, referral circles and partner introductions for entrepreneurs and professionals across our chapters.",
    icon: Handshake,
    href: "/business",
  },
  {
    slug: "chapters-membership",
    title: "Chapters & Membership",
    value: "City chapters that bring members together, close to home.",
    intro: "Join a city chapter and become part of an organised, trusted network.",
    icon: Users,
    href: "/chapters",
  },
  {
    slug: "social-cultural",
    title: "Social & Cultural Programs",
    value: "Festivals, sports and evenings that keep the community close.",
    intro: "Signature events across culture, sport, career and celebration, all year round.",
    icon: PartyPopper,
    href: "/events",
  },
  {
    slug: "skill-career",
    title: "Skill & Career Development",
    value: "Mentoring, workshops and a foot in the door for young talent.",
    intro:
      "Mentoring, workshops, internships and a job board connecting young talent with community businesses.",
    icon: GraduationCap,
    href: "/careers",
  },
  {
    slug: "brand-event-management",
    title: "Brand & Event Management",
    value: "Thoughtful events and brand experiences, planned end to end.",
    intro: "Event planning and brand experiences delivered by the team behind our signature events.",
    icon: Calendar,
    href: "/event-management",
  },
  {
    slug: "house-of-brands",
    title: "House of Brands",
    value: "Community-built brands with an engaged, high-trust audience.",
    intro: "A home for community-built brands, and a high-trust audience for partners and sponsors.",
    icon: Gem,
    href: "/house-of-brands",
  },
  {
    slug: "welfare-expansion",
    title: "Welfare & Expansion",
    value: "Support for members in need, and new chapters in new cities.",
    intro: "Welfare initiatives for members and families, and new chapters as the network grows.",
    icon: HandHeart,
    href: "/welfare",
  },
];

export const verticalHref = (v: Vertical) => v.href ?? `/verticals/${v.slug}`;

export const comingSoonVerticals = verticals.filter((v) => v.href === null);

export const getVertical = (slug: string) => verticals.find((v) => v.slug === slug);
