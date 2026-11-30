"use client";

import { useState } from "react";
import { PillTabs } from "@/components/ui/Pill";
import { HelpOfferForm } from "./HelpOfferForm";
import { SupportRequestForm } from "./SupportRequestForm";

type Mode = "support" | "help";

const modes: ReadonlyArray<{ id: Mode; label: string }> = [
  { id: "support", label: "I need support" },
  { id: "help", label: "I want to help" },
];

/** Toggle between the confidential support request and the offer-help form. */
export function WelfareForms() {
  const [mode, setMode] = useState<Mode>("support");
  return (
    <div>
      <PillTabs options={modes} value={mode} onChange={setMode} label="Choose a form" className="sm:justify-start" />
      <div className="mt-8">
        {/* Both stay mounted so switching tabs never loses what was typed */}
        <div hidden={mode !== "support"}>
          <SupportRequestForm />
        </div>
        <div hidden={mode !== "help"}>
          <HelpOfferForm />
        </div>
      </div>
    </div>
  );
}
