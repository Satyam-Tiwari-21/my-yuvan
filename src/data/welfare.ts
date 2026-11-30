/**
 * Welfare & Expansion (Phase A).
 *
 * ⚠️ DRAFT / PLACEHOLDER CONTENT
 * - `welfareProgrammes` are example programme areas. The client must confirm which
 *   programmes actually run today before launch (`isPlaceholder: true` shows a note).
 * - FAQ answers describe the recommended process; the client must confirm them.
 * - `impactStats` is intentionally EMPTY. The "Our impact" section stays hidden until
 *   real, verifiable figures are added here. Never invent impact numbers.
 */
import { GraduationCap, HandHeart, HeartPulse, LifeBuoy, Sprout, type LucideIcon } from "lucide-react";

export type WelfareProgramme = { title: string; text: string; icon: LucideIcon };

export const programmesArePlaceholder = true;

export const welfareProgrammes: WelfareProgramme[] = [
  { title: "Education support", text: "Help with school and college fees, books and exam preparation.", icon: GraduationCap },
  { title: "Medical assistance", text: "Guidance and support for families facing medical emergencies.", icon: HeartPulse },
  { title: "Emergency help", text: "Quick, discreet support when a family faces a sudden crisis.", icon: LifeBuoy },
  { title: "Senior & family care", text: "Looking in on elders and families who need a helping hand.", icon: HandHeart },
  { title: "Community drives", text: "Blood donation camps, relief drives and seasonal service projects.", icon: Sprout },
];

/** Real, verified figures only, e.g. { value: 12, suffix: "", label: "Students supported" }. */
export const impactStats: Array<{ value: number; suffix: string; label: string }> = [];

// Chapter data lives in data/chapters.ts (shared with the Chapters page).
export { chapterSteps, chapters, type Chapter } from "./chapters";

export const welfareFaqs = [
  {
    q: "Is my request for support confidential?",
    a: "Yes. Requests are seen only by our welfare committee and are never published or shared without your permission.",
  },
  {
    q: "Who can ask for support?",
    a: "Reach out and our welfare committee will guide you. Each request is discussed personally on a call.",
  },
  {
    q: "Can I donate money online?",
    a: "Not at the moment. If you would like to contribute, choose \"Offer help\" and our team will explain how you can support a cause.",
  },
  {
    q: "How do I know an appeal for help is genuine?",
    a: "My Yuvan will never ask you to transfer money to a personal account. If in doubt, call us on our official number before you act.",
  },
  {
    q: "What does it take to start a chapter?",
    a: "Usually a small group of committed families and someone willing to coordinate locally. Our core team walks you through every step.",
  },
];
