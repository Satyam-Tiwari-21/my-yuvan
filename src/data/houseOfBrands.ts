/**
 * House of Brands (Phase A).
 * ⚠️ DRAFT COPY: partnership options, brand support and FAQ are proposals the
 * client must confirm. Audience figures come only from site.stats (real).
 * Never publish invented reach or audience numbers here.
 */
import { BadgePercent, Camera, Handshake, Megaphone, PartyPopper, ShoppingBag, Store, Users } from "lucide-react";
import type { IconItem } from "@/components/ui/Blocks";

export const partnerOptions: IconItem[] = [
  { title: "Event sponsorship", text: "Put your brand at the heart of our signature events.", icon: PartyPopper },
  { title: "Advertising", text: "Reach members across our website, events and communications.", icon: Megaphone },
  { title: "Member offers", text: "Offer exclusive benefits to a high-trust community.", icon: BadgePercent },
  { title: "Collaborations", text: "Co-create products and experiences with the network.", icon: Handshake },
];

export const brandSupport: IconItem[] = [
  { title: "Showcase", text: "Be featured as part of the My Yuvan House of Brands.", icon: Store },
  { title: "Event stalls", text: "Meet customers face to face at signature events.", icon: ShoppingBag },
  { title: "Introductions", text: "Connect with distributors, suppliers and partners in the network.", icon: Users },
  { title: "Storytelling", text: "Share the story behind your brand with the community.", icon: Camera },
];

export const sponsorInterests = ["Event sponsorship", "Advertising", "Member offers or discounts", "Brand collaboration"] as const;
export const sponsorBudgets = ["Prefer to discuss", "Under ₹50,000", "₹50,000–2 lakh", "₹2–5 lakh", "More than ₹5 lakh"] as const;
export const brandCategories = [
  "Food & beverages",
  "Fashion & textiles",
  "Jewellery & accessories",
  "Home & lifestyle",
  "Health & wellness",
  "Services",
  "Other",
] as const;

export const brandFaqs = [
  {
    q: "Who is the audience?",
    a: "An engaged, high-trust community of entrepreneurs, professionals, young talent and families from the Maheshwari community, across Indore and Mumbai.",
  },
  {
    q: "Is there a media kit?",
    a: "A media kit is being prepared. Tick the option in the form and we will send it as soon as it is ready.",
  },
  {
    q: "What counts as a community brand?",
    a: "A brand founded or run by members of the community. Tell us about yours and our team will be in touch.",
  },
  {
    q: "Do you accept every sponsor?",
    a: "We partner with brands that fit the community's values, so every partnership is discussed personally first.",
  },
];
