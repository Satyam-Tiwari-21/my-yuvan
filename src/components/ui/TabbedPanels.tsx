"use client";

import { useState, type ReactNode } from "react";
import { PillTabs } from "@/components/ui/Pill";

/**
 * Pill tabs that switch between panels (e.g. two forms). Every panel stays
 * mounted, so switching never loses what was typed.
 */
export function TabbedPanels({
  label,
  tabs,
}: {
  label: string;
  tabs: ReadonlyArray<{ id: string; label: string; content: ReactNode }>;
}) {
  const [active, setActive] = useState(tabs[0]?.id ?? "");
  return (
    <div>
      <PillTabs
        options={tabs.map(({ id, label: l }) => ({ id, label: l }))}
        value={active}
        onChange={setActive}
        label={label}
        className="sm:justify-start"
      />
      <div className="mt-8">
        {tabs.map((t) => (
          <div key={t.id} hidden={t.id !== active}>
            {t.content}
          </div>
        ))}
      </div>
    </div>
  );
}
