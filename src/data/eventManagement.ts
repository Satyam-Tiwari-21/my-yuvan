/**
 * Brand & Event Management (Phase A).
 * ⚠️ DRAFT COPY: the service list, process and FAQ are proposals. The client
 * must confirm which services they actually offer. The portfolio uses the
 * client's own signature events (real).
 */
import { Landmark, Megaphone, PartyPopper, Plane, Sparkles } from "lucide-react";
import type { IconItem } from "@/components/ui/Blocks";

export const eventServices: IconItem[] = [
  { title: "Community & cultural", text: "Festivals, cultural evenings and community celebrations.", icon: PartyPopper },
  { title: "Business events", text: "Conferences, launches, award nights and networking meets.", icon: Landmark },
  { title: "Brand activations", text: "Experiences that put brands in front of an engaged audience.", icon: Megaphone },
  { title: "Family celebrations", text: "Milestones and gatherings, planned with care.", icon: Sparkles },
  { title: "Group travel", text: "Trips planned end to end with trusted travel partners.", icon: Plane },
];

export const eventProcess = [
  { title: "Share your brief", text: "Tell us the occasion, the date, the guests and what success looks like." },
  { title: "Plan & proposal", text: "We come back with ideas, a plan and a clear quote." },
  { title: "We deliver", text: "Venue, vendors, programme and on-the-day management." },
  { title: "Memories", text: "Photos, wrap-up and feedback, so the next one is even better." },
];

/** Signature events shown as the portfolio (slugs from data/events.ts). */
export const portfolioSlugs = [
  "installation-ceremony",
  "award-night",
  "fashion-show",
  "ypl-cricket",
  "adab-ki-mehfil",
  "new-year-party",
];

export const eventTypes = [
  "Community or cultural event",
  "Business event or conference",
  "Brand launch or activation",
  "Family celebration",
  "Group travel",
  "Something else",
] as const;
export const guestRanges = ["Under 50", "50–150", "150–300", "300–500", "More than 500"] as const;
export const budgetRanges = [
  "Prefer to discuss",
  "Under ₹1 lakh",
  "₹1–5 lakh",
  "₹5–15 lakh",
  "More than ₹15 lakh",
] as const;

export const eventMgmtFaqs = [
  {
    q: "What kind of events do you take on?",
    a: "Tell us about your occasion. Our team will let you know honestly whether it is a good fit and how we can help.",
  },
  {
    q: "Do you work outside Indore?",
    a: "Our signature events run in Indore and Mumbai. Share your city in the enquiry and we will tell you what is possible.",
  },
  {
    q: "How early should we get in touch?",
    a: "The earlier the better, especially for large events and peak festival dates.",
  },
  {
    q: "Is there a minimum budget?",
    a: "We discuss budgets openly on the first call and suggest what can be done within yours.",
  },
];
