"use client";

import { ConfigForm } from "@/components/ui/ConfigForm";
import { budgetRanges, eventTypes, guestRanges } from "@/data/eventManagement";
import { submitEventEnquiry } from "@/lib/api";
import { eventEnquirySchema } from "./schema";

export function EventEnquiryForm() {
  return (
    <ConfigForm
      schema={eventEnquirySchema}
      submit={submitEventEnquiry}
      config={{
        id: "ee",
        label: "Plan an event with us",
        submitLabel: "Send enquiry",
        success: {
          title: "Enquiry received",
          body: "Thank you. Our events team will call you to understand the brief and share ideas.",
        },
        fields: [
          { name: "name", label: "Your name", type: "text", autoComplete: "name", width: "half" },
          { name: "organisation", label: "Organisation", type: "text", optional: true, autoComplete: "organization", width: "half" },
          { name: "phone", label: "Mobile number", type: "tel", hint: "10-digit Indian mobile", autoComplete: "tel-national", width: "half" },
          { name: "email", label: "Email", type: "email", autoComplete: "email", width: "half" },
          { name: "eventType", label: "Type of event", type: "select", options: eventTypes },
          { name: "eventDate", label: "Preferred date", type: "date", optional: true, hint: "Leave blank if flexible", width: "half" },
          { name: "city", label: "City", type: "text", autoComplete: "address-level2", width: "half" },
          { name: "guests", label: "Number of guests", type: "select", options: guestRanges, width: "half" },
          { name: "budget", label: "Budget", type: "select", options: budgetRanges, width: "half" },
          {
            name: "details",
            label: "Tell us about the occasion",
            type: "textarea",
            hint: "What it is for, the feel you want and anything that must happen.",
            rows: 5,
            maxLength: 1000,
          },
          { name: "consent", label: "I agree to be contacted by My Yuvan about this enquiry.", type: "consent" },
        ],
      }}
    />
  );
}
