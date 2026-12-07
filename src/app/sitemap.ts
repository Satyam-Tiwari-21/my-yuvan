import type { MetadataRoute } from "next";
import { siteUrl } from "@/data/site";
import { events } from "@/data/events";
import { comingSoonVerticals } from "@/data/verticals";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: Array<{ path: string; priority: number }> = [
    { path: "/", priority: 1 },
    { path: "/join", priority: 0.9 },
    { path: "/resources", priority: 0.5 },
    { path: "/matrimony", priority: 0.8 },
    { path: "/welfare", priority: 0.7 },
    { path: "/chapters", priority: 0.8 },
    { path: "/business", priority: 0.7 },
    { path: "/careers", priority: 0.7 },
    { path: "/event-management", priority: 0.6 },
    { path: "/house-of-brands", priority: 0.6 },
    { path: "/events", priority: 0.8 },
    { path: "/gallery", priority: 0.7 },
    { path: "/about", priority: 0.7 },
    { path: "/verticals", priority: 0.7 },
    { path: "/contact", priority: 0.6 },
    { path: "/privacy", priority: 0.2 },
    { path: "/terms", priority: 0.2 },
    { path: "/refunds", priority: 0.2 },
    ...events.map((e) => ({ path: `/events/${e.slug}`, priority: 0.6 })),
    ...comingSoonVerticals.map((v) => ({ path: `/verticals/${v.slug}`, priority: 0.3 })),
  ];
  return pages.map(({ path, priority }) => ({
    url: `${siteUrl}${path === "/" ? "" : path}`,
    changeFrequency: "monthly",
    priority,
  }));
}
