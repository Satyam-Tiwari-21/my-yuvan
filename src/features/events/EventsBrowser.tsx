"use client";

import { Search, X } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { PillTabs } from "@/components/ui/Pill";
import { eventCategories, events, type EventCategory } from "@/data/events";
import { EventCard } from "./EventCard";

type Filter = "all" | EventCategory;
const filters: ReadonlyArray<{ id: Filter; label: string }> = [{ id: "all", label: "All" }, ...eventCategories];

/** Category pills + name search over the 15 signature events. */
export function EventsBrowser() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const searchId = useId();

  const q = query.trim().toLowerCase();
  const visible = events.filter(
    (e) => (filter === "all" || e.category === filter) && (q === "" || e.name.toLowerCase().includes(q)),
  );

  const reset = () => {
    setFilter("all");
    setQuery("");
  };

  return (
    <div>
      <div className="flex flex-col items-center gap-6">
        <PillTabs options={filters} value={filter} onChange={setFilter} label="Filter events by category" />
        <div className="relative w-full max-w-md">
          <label htmlFor={searchId} className="sr-only">
            Search events by name
          </label>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-soft" />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, e.g. Quiz"
            className="w-full rounded-full border border-teal-deep/20 bg-white py-3 pr-11 pl-12 text-base shadow-sm placeholder:text-ink/45 focus:border-teal [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-soft hover:bg-beige"
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
        </div>
      </div>

      <p aria-live="polite" className="mt-8 text-center text-sm text-ink-soft">
        Showing {visible.length} of {events.length} events
      </p>

      {visible.length > 0 ? (
        <ul key={filter} className="mt-8 grid animate-hero-in gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {visible.map((e) => (
            <li key={e.slug}>
              <EventCard event={e} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mx-auto mt-10 max-w-md rounded-3xl bg-white p-10 text-center shadow-soft">
          <p className="font-display text-xl tracking-wide text-teal-deep uppercase">No events found</p>
          <p className="mt-2 text-sm text-ink-soft">Try a different name or category.</p>
          <Button variant="outline" size="sm" className="mt-6" onClick={reset}>
            Show all events
          </Button>
        </div>
      )}
    </div>
  );
}
