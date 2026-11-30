/**
 * Skill & Career Development (Phase A).
 * ⚠️ DRAFT COPY: programme areas, steps and FAQ describe the recommended
 * approach. The client must confirm them. Related events are real.
 */
import { BriefcaseBusiness, GraduationCap, Mic, Users } from "lucide-react";
import type { IconItem } from "@/components/ui/Blocks";

export const careerProgrammes: IconItem[] = [
  { title: "Mentoring", text: "One-to-one guidance from members who have walked the path before you.", icon: Users },
  { title: "Workshops & talks", text: "Practical sessions on skills, money and careers, led by community experts.", icon: Mic },
  { title: "Internships", text: "A foot in the door with businesses across the network.", icon: BriefcaseBusiness },
  { title: "Higher studies", text: "Advice on courses, colleges and exams from people who know.", icon: GraduationCap },
];

export const careerSteps = [
  { title: "Tell us about you", text: "Where you are now and what you are looking for." },
  { title: "We find a match", text: "Our team suggests a mentor, workshop or opportunity that fits." },
  { title: "First conversation", text: "We introduce you and set up the first chat." },
  { title: "Keep growing", text: "Join workshops and career events through the year." },
];

/** Real signature events related to careers (slugs from data/events.ts). */
export const careerEventSlugs = ["my-career", "my-idol", "my-money-my-life"];

export const careerFaqs = [
  {
    q: "Who can ask for guidance?",
    a: "Students, recent graduates and young professionals from the community. If you are under 18, please ask a parent to fill in the form with you.",
  },
  {
    q: "Is mentoring free?",
    a: "Mentors volunteer their time. Our team will confirm any costs for workshops or programmes before you sign up.",
  },
  {
    q: "Who are the mentors?",
    a: "Members of the network, including entrepreneurs and professionals such as CAs, doctors and consultants, who volunteer to guide young talent.",
  },
  {
    q: "Can my company offer internships?",
    a: "Yes. Choose \"I want to mentor\" and tick internships. Our team will get in touch.",
  },
];
