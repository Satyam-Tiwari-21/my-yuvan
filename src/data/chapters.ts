/**
 * Chapters & Membership.
 * `chapters` is real (Indore, Mumbai). Add cities here as they launch.
 * ⚠️ DRAFT COPY: chapter benefits and the membership FAQ describe the recommended
 * approach; the client must confirm them. Fees come from data/site.ts.
 */
import { CalendarCheck, Handshake, PartyPopper, Users } from "lucide-react";
import type { IconItem } from "@/components/ui/Blocks";

export type Chapter = { city: string; state: string; status: "active" | "forming" };

export const chapters: Chapter[] = [
  { city: "Indore", state: "Madhya Pradesh", status: "active" },
  { city: "Mumbai", state: "Maharashtra", status: "active" },
];

/** How a new chapter starts (shown on /welfare and /chapters). */
export const chapterSteps = [
  { title: "Register interest", text: "Tell us about your city and the families who might join." },
  { title: "Call with the core team", text: "We talk through what a chapter involves and how we support you." },
  { title: "Gather founding members", text: "Bring together a small group of committed families and professionals." },
  { title: "Launch your chapter", text: "Celebrate with an Installation Ceremony and welcome your first members." },
];

export const chapterBenefits: IconItem[] = [
  { title: "Regular meet-ups", text: "Get to know members in your city, not just online.", icon: CalendarCheck },
  { title: "Local referrals", text: "Business and professional introductions close to home.", icon: Handshake },
  { title: "Events nearby", text: "Signature events and smaller gatherings in your city.", icon: PartyPopper },
  { title: "One network", text: "Your chapter connects you to every other city in the network.", icon: Users },
];

export const membershipFaqs = [
  {
    q: "Who can become a member?",
    a: "My Yuvan starts with the Maheshwari community. Apply online and our team will confirm eligibility on your review call.",
  },
  {
    q: "Do I pay online?",
    a: "Yes, once our team has verified your application. Log in to your account, or use the Pay now button on this page, and pay by UPI, card, net banking or wallet.",
  },
  {
    q: "I live outside Indore and Mumbai. Can I join?",
    a: "Yes. Just type your city when you apply. We will connect you with the nearest chapter, or help you start one in your city.",
  },
  {
    q: "What happens after I apply?",
    a: "Our team calls you within 48 hours for a short review call. Once approved, you are welcomed into your chapter.",
  },
];
