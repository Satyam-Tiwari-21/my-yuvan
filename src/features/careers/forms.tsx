"use client";

import { ConfigForm } from "@/components/ui/ConfigForm";
import { submitMenteeRequest, submitMentorOffer } from "@/lib/api";
import {
  availabilityOptions,
  experienceOptions,
  guidanceNeeds,
  menteeSchema,
  mentorOffers,
  mentorSchema,
  stageOptions,
} from "./schema";

export function MenteeForm() {
  return (
    <ConfigForm
      schema={menteeSchema}
      submit={submitMenteeRequest}
      config={{
        id: "me",
        label: "Find a mentor",
        submitLabel: "Find me a mentor",
        intro: (
          <p className="rounded-2xl bg-cream px-4 py-3 text-sm text-ink-soft">
            Under 18? Please fill this in together with a parent.
          </p>
        ),
        success: {
          title: "We are on it",
          body: "Thank you. Our team will look for the right mentor or opportunity and call you.",
        },
        fields: [
          { name: "name", label: "Your name", type: "text", autoComplete: "name", width: "half" },
          { name: "phone", label: "Mobile number", type: "tel", hint: "10-digit Indian mobile", autoComplete: "tel-national", width: "half" },
          { name: "email", label: "Email", type: "email", autoComplete: "email", width: "half" },
          { name: "city", label: "City", type: "text", autoComplete: "address-level2", width: "half" },
          { name: "stage", label: "Where are you now?", type: "select", options: stageOptions, width: "half" },
          { name: "field", label: "Field of study or work", type: "text", placeholder: "e.g. Commerce, Engineering", width: "half" },
          { name: "lookingFor", label: "What are you looking for? Choose all that apply.", type: "checkboxes", options: guidanceNeeds },
          { name: "message", label: "Anything else we should know?", type: "textarea", optional: true, rows: 3, maxLength: 600 },
          { name: "consent", label: "I agree to be contacted by My Yuvan about mentoring and opportunities.", type: "consent" },
        ],
      }}
    />
  );
}

export function MentorForm() {
  return (
    <ConfigForm
      schema={mentorSchema}
      submit={submitMentorOffer}
      config={{
        id: "mo",
        label: "Become a mentor",
        submitLabel: "Offer to mentor",
        success: {
          title: "Thank you for giving back",
          body: "Our team will call you to understand how you would like to help and match you with young talent.",
        },
        fields: [
          { name: "name", label: "Your name", type: "text", autoComplete: "name", width: "half" },
          { name: "phone", label: "Mobile number", type: "tel", hint: "10-digit Indian mobile", autoComplete: "tel-national", width: "half" },
          { name: "email", label: "Email", type: "email", autoComplete: "email", width: "half" },
          { name: "city", label: "City", type: "text", autoComplete: "address-level2", width: "half" },
          { name: "profession", label: "Profession", type: "text", placeholder: "e.g. Chartered Accountant", width: "half" },
          { name: "experience", label: "Experience", type: "select", options: experienceOptions, width: "half" },
          { name: "offers", label: "How would you like to help? Choose all that apply.", type: "checkboxes", options: mentorOffers },
          { name: "availability", label: "Availability", type: "select", options: availabilityOptions },
          { name: "consent", label: "I agree to be contacted by My Yuvan about mentoring.", type: "consent" },
        ],
      }}
    />
  );
}
