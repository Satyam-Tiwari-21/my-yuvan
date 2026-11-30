import { Briefcase, GraduationCap, Heart, Megaphone, Sparkles, Store, type LucideIcon } from "lucide-react";

export type Audience = { title: string; text: string; icon: LucideIcon };

export const audiences: Audience[] = [
  { title: "Entrepreneurs", text: "Referrals, partners and new markets.", icon: Store },
  { title: "Professionals", text: "CAs, doctors and consultants growing their practice.", icon: Briefcase },
  { title: "Young talent", text: "Guidance, skills and a foot in the door.", icon: GraduationCap },
  { title: "Families", text: "Trusted, well-matched life partners.", icon: Heart },
  { title: "Culture lovers", text: "Festivals, sports and social life all year.", icon: Sparkles },
  { title: "Brands", text: "An engaged, high-trust audience.", icon: Megaphone },
];

export const alsoServed = ["Sponsors", "Advertisers", "Trainers", "Event partners", "Travel partners"];
