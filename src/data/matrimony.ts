/**
 * Matrimony & Matchmaking (Phase A: assisted matchmaking).
 *
 * ⚠️ DRAFT POLICY COPY: the promises, steps and FAQ answers below describe the
 * recommended privacy-first process. The client must confirm each one matches
 * how their matchmaking team will actually work before launch.
 */
import { BadgeCheck, EyeOff, HeartHandshake, Users, type LucideIcon } from "lucide-react";

export type TrustPromise = { title: string; text: string; icon: LucideIcon };

export const matrimonyPromises: TrustPromise[] = [
  {
    title: "Verified by My Yuvan",
    text: "Every biodata is checked by our team on a personal call before any introduction is made.",
    icon: BadgeCheck,
  },
  {
    title: "Family-first",
    text: "Parents and families are welcome to submit and stay involved at every step.",
    icon: Users,
  },
  {
    title: "Private by default",
    text: "Nothing is published. Photos and contact details are shared only with your consent.",
    icon: EyeOff,
  },
  {
    title: "Personal introductions",
    text: "Our team suggests matches thoughtfully, within a trusted community network.",
    icon: HeartHandshake,
  },
];

export const matrimonySteps = [
  { title: "Submit a biodata", text: "Share the candidate's details, family background and preferences. It takes about 5 minutes." },
  { title: "Verification call", text: "Our matchmaking team calls to confirm the details and understand what the family is looking for." },
  { title: "Thoughtful introductions", text: "When we find a suitable match, we share profiles with both families, only with consent." },
  { title: "Families meet", text: "If both sides agree, we help arrange the first conversation or meeting." },
];

export const privacyPromises = [
  "Biodata details are never published on the website.",
  "Photos are requested privately after the verification call, never through a public form.",
  "Phone numbers are shared with another family only after both sides agree.",
  "You can pause or withdraw a biodata at any time by contacting us.",
];

export const matrimonyFaqs = [
  {
    q: "Who can see the details we submit?",
    a: "Only the My Yuvan matchmaking team. A profile is shared with another family only after verification and with your consent.",
  },
  {
    q: "Can parents or relatives submit a biodata?",
    a: "Yes. Choose who is filling in the form on the first step. We ask you to confirm the candidate knows about and agrees to the submission.",
  },
  {
    q: "Do we need to upload photos?",
    a: "No. To protect privacy, our team will request photos separately after the verification call.",
  },
  {
    q: "Can we withdraw the biodata later?",
    a: "Yes, at any time. Call or email us and we will remove the details.",
  },
];
