/**
 * Signature events. Edit freely.
 *
 * - `short` appears on cards; `description` paragraphs appear on the detail page.
 *   These are neutral DRAFT descriptions; ask the client to review the wording.
 * - `nextEdition`: leave date/venue as null until confirmed. The site shows
 *   "To be announced". Never fill these with guesses.
 * - `image` is the cover image key; gallery images are `${image}-1..3`
 *   (see data/images.ts and IMAGES_NEEDED.md).
 */

export const eventCategories = [
  { id: "cultural", label: "Cultural" },
  { id: "sports", label: "Sports" },
  { id: "business-career", label: "Business & Career" },
  { id: "social", label: "Social" },
  { id: "travel", label: "Travel" },
] as const;

export type EventCategory = (typeof eventCategories)[number]["id"];

export type SignatureEvent = {
  slug: string;
  name: string;
  category: EventCategory;
  short: string;
  description: string[];
  image: string;
  nextEdition: { date: string | null; venue: string | null };
};

const tba = { date: null, venue: null };

export const events: SignatureEvent[] = [
  {
    slug: "installation-ceremony",
    name: "Installation Ceremony",
    category: "social",
    short: "The formal evening where each new team takes charge and members come together.",
    description: [
      "The Installation Ceremony marks the start of a new term. The incoming team is formally welcomed, and members, families and well-wishers gather to celebrate the year ahead.",
      "It is one of the best occasions to meet the wider network in one room.",
    ],
    image: "event-installation",
    nextEdition: tba,
  },
  {
    slug: "yuvaan-ki-udaan",
    name: "Yuvaan Ki Udaan",
    category: "social",
    short: "An airport-themed evening about big dreams and bright futures.",
    description: [
      "The venue becomes an international airport for the night, from the boarding-gate entrance and boarding passes to cabin-crew hosts and departure boards.",
      "Members and families check in, pose at the gate and take off together for an evening of fun, dance and celebration.",
    ],
    image: "event-yuvaan-ki-udaan",
    nextEdition: tba,
  },
  {
    slug: "casino-night",
    name: "Casino Night",
    category: "social",
    short: "A masked casino-themed evening of games, glamour and celebration.",
    description: [
      "A casino-themed evening with roulette wheels, playing cards and dice, where members dress up in masks and red and black.",
      "Guests walk the checkered floor, play the tables for fun and spend the night celebrating with friends.",
    ],
    image: "event-casino-night",
    nextEdition: tba,
  },
  {
    slug: "kbc-quiz",
    name: "KBC Quiz",
    category: "cultural",
    short: "A game-show style quiz evening for members and families.",
    description: [
      "A quiz evening in a familiar game-show format, where members and their families test their general knowledge together.",
      "Expect friendly competition, quick thinking and plenty of laughter from the audience.",
    ],
    image: "event-kbc",
    nextEdition: tba,
  },
  {
    slug: "govind-chale-aao",
    name: "Govind Chale Aao",
    category: "cultural",
    short: "A devotional and cultural gathering that brings families together.",
    description: [
      "A devotional and cultural evening rooted in tradition, bringing families and generations together in celebration.",
      "An occasion to slow down, share music and faith, and reconnect with community roots.",
    ],
    image: "event-govind",
    nextEdition: tba,
  },
  {
    slug: "ypl-cricket",
    name: "YPL (Cricket)",
    category: "sports",
    short: "The community cricket league: teams, fixtures and plenty of spirit.",
    description: [
      "YPL is the community's own cricket league. Member teams compete across matches, with supporters cheering from the boundary.",
      "It is a chance to play, build team spirit and meet members away from the boardroom.",
    ],
    image: "event-ypl",
    nextEdition: tba,
  },
  {
    slug: "treasure-hunt",
    name: "Treasure Hunt",
    category: "sports",
    short: "Clues, teamwork and a race to the finish across the city.",
    description: [
      "Teams follow a trail of clues and challenges, racing to be first to the finish.",
      "A fun, active way for members and families to work together and get to know each other.",
    ],
    image: "event-treasure-hunt",
    nextEdition: tba,
  },
  {
    slug: "pool-party",
    name: "Pool Party",
    category: "social",
    short: "A relaxed day of music, food and friends by the pool.",
    description: [
      "A relaxed afternoon by the pool with music, food and good company.",
      "One of the most informal events of the year, and an easy first event for new members.",
    ],
    image: "event-pool-party",
    nextEdition: tba,
  },
  {
    slug: "movie-show",
    name: "Movie Show",
    category: "social",
    short: "A community screening for members and their families.",
    description: [
      "Members and families come together for a shared movie screening.",
      "A simple, well-loved evening out with the community.",
    ],
    image: "event-movie-show",
    nextEdition: tba,
  },
  {
    slug: "my-money-my-life",
    name: "My Money My Life",
    category: "business-career",
    short: "A practical session on personal finance, saving and planning.",
    description: [
      "A practical session on personal finance: saving, investing basics and planning for life's milestones.",
      "Designed for members at every stage, from first salary to family planning.",
    ],
    image: "event-my-money",
    nextEdition: tba,
  },
  {
    slug: "award-night",
    name: "Award Night",
    category: "social",
    short: "An evening that recognises members and their achievements.",
    description: [
      "An evening to recognise members, volunteers and achievers whose work has made a difference.",
      "A celebration of the people who make the network what it is.",
    ],
    image: "event-award-night",
    nextEdition: tba,
  },
  {
    slug: "adab-ki-mehfil",
    name: "Adab Ki Mehfil",
    category: "cultural",
    short: "An evening of poetry, shayari and the spoken word.",
    description: [
      "An intimate evening of poetry, shayari and the spoken word.",
      "For anyone who loves language, verse and a quiet, appreciative audience.",
    ],
    image: "event-adab",
    nextEdition: tba,
  },
  {
    slug: "my-idol",
    name: "My Idol",
    category: "business-career",
    short: "Conversations with achievers who share their journeys.",
    description: [
      "Conversations with achievers who share the stories, setbacks and choices behind their journeys.",
      "Especially valuable for young members looking for role models and practical advice.",
    ],
    image: "event-my-idol",
    nextEdition: tba,
  },
  {
    slug: "fashion-show",
    name: "Fashion Show",
    category: "cultural",
    short: "A showcase of style, tradition and community talent on the ramp.",
    description: [
      "A showcase of style and tradition, with community members and local talent on the ramp.",
      "A celebration of creativity, confidence and design.",
    ],
    image: "event-fashion-show",
    nextEdition: tba,
  },
  {
    slug: "new-year-party",
    name: "New Year Party",
    category: "social",
    short: "Ring in the new year with the community.",
    description: [
      "The community comes together to ring in the new year with music, food and celebration.",
      "A festive close to the year, shared with friends and families.",
    ],
    image: "event-new-year",
    nextEdition: tba,
  },
  {
    slug: "my-career",
    name: "My Career",
    category: "business-career",
    short: "Career guidance for students and young professionals.",
    description: [
      "Career guidance for students and young professionals, with insights from members across industries.",
      "Ask questions, explore paths and make connections that can open doors.",
    ],
    image: "event-my-career",
    nextEdition: tba,
  },
  {
    slug: "overseas-trip",
    name: "Overseas Trip",
    category: "travel",
    short: "A group trip abroad with fellow members.",
    description: [
      "A group trip abroad with fellow members and families, planned so you can simply enjoy the journey.",
      "Travel together, explore somewhere new and come back with lasting friendships.",
    ],
    image: "event-overseas-trip",
    nextEdition: tba,
  },
];

export const getEvent = (slug: string) => events.find((e) => e.slug === slug);

export const categoryLabel = (id: EventCategory) =>
  eventCategories.find((c) => c.id === id)?.label ?? id;

export const galleryKeys = (e: SignatureEvent) => [1, 2, 3].map((n) => `${e.image}-${n}`);
