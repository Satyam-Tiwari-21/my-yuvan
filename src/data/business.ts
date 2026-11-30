/**
 * Business Networking (Phase A).
 * ⚠️ DRAFT COPY: benefits, steps and FAQ describe the recommended process.
 * The client must confirm them. Sector options are form choices, not claims
 * about which sectors are in the network today.
 */
import { BadgeCheck, Handshake, MapPin, Megaphone } from "lucide-react";
import type { IconItem } from "@/components/ui/Blocks";

export const businessBenefits: IconItem[] = [
  { title: "Trusted referrals", text: "Introductions from people who already know your work and vouch for it.", icon: Handshake },
  { title: "New markets", text: "Reach customers and partners across our chapters in Indore and Mumbai.", icon: MapPin },
  { title: "Verified partners", text: "Find suppliers, professionals and collaborators checked by the network.", icon: BadgeCheck },
  { title: "Visibility", text: "Be seen at chapter meets and signature events by an engaged audience.", icon: Megaphone },
];

export const businessSteps = [
  { title: "List your business", text: "Tell us what you do, who you serve and the kind of referrals you want." },
  { title: "We verify", text: "Our team checks the details on a short call." },
  { title: "Get introduced", text: "We connect you with members who need what you offer, and vice versa." },
  { title: "Grow together", text: "Give referrals, receive referrals, and build lasting partnerships." },
];

export const businessSectors = [
  "Manufacturing",
  "Trading & distribution",
  "Textiles & apparel",
  "Retail",
  "Real estate & construction",
  "Finance, accounting & tax",
  "Legal",
  "Healthcare",
  "Education & training",
  "IT & technology",
  "Food & hospitality",
  "Media, events & marketing",
  "Other",
] as const;

export const businessFaqs = [
  {
    q: "Do I need to be a member to list my business?",
    a: "The business directory is being built for members first. Anyone can register today, and our team will explain how membership and listing work.",
  },
  {
    q: "Is my listing public?",
    a: "Not yet. In this first phase, details go only to our team, who make introductions personally.",
  },
  {
    q: "How are referrals made?",
    a: "Tell us what you need. Our team and chapter members suggest trusted contacts and introduce you directly.",
  },
  {
    q: "Is there a fee for referrals?",
    a: "No fee is charged for introductions in this phase.",
  },
];
