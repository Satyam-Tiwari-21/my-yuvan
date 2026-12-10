"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";

/** Opens the browser's print dialog, so members can print or save the receipt as a PDF. */
export function PrintReceiptButton() {
  return (
    <Button type="button" onClick={() => window.print()} variant="outline" size="sm" className="flex-1">
      <Printer className="size-4" aria-hidden /> Print receipt
    </Button>
  );
}
