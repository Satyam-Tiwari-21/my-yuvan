"use client";

import { ConfigForm } from "@/components/ui/ConfigForm";
import { businessSectors } from "@/data/business";
import { submitBusinessListing, submitReferralRequest } from "@/lib/api";
import { businessListingSchema, memberStatusOptions, referralNeeds, referralRequestSchema } from "./schema";

export function BusinessListingForm() {
  return (
    <ConfigForm
      schema={businessListingSchema}
      submit={submitBusinessListing}
      config={{
        id: "bl",
        label: "List your business",
        submitLabel: "List my business",
        success: {
          title: "Business received",
          body: "Thank you. Our team will call you to verify the details and talk about introductions.",
        },
        fields: [
          { name: "ownerName", label: "Your name", type: "text", autoComplete: "name", width: "half" },
          { name: "businessName", label: "Business name", type: "text", autoComplete: "organization", width: "half" },
          { name: "phone", label: "Mobile number", type: "tel", hint: "10-digit Indian mobile", autoComplete: "tel-national", width: "half" },
          { name: "email", label: "Email", type: "email", autoComplete: "email", width: "half" },
          { name: "city", label: "City", type: "text", autoComplete: "address-level2", width: "half" },
          { name: "sector", label: "Sector", type: "select", options: businessSectors, width: "half" },
          {
            name: "description",
            label: "What does your business do?",
            type: "textarea",
            hint: "Products or services, and who your customers are.",
            maxLength: 600,
          },
          { name: "lookingFor", label: "What kind of referrals would help you most?", type: "text", optional: true },
          { name: "website", label: "Website or Instagram", type: "url", optional: true, placeholder: "https://", width: "half" },
          { name: "memberStatus", label: "Are you a My Yuvan member?", type: "select", options: memberStatusOptions, width: "half" },
          { name: "consent", label: "I agree to be contacted by My Yuvan about my business listing.", type: "consent" },
        ],
      }}
    />
  );
}

export function ReferralRequestForm() {
  return (
    <ConfigForm
      schema={referralRequestSchema}
      submit={submitReferralRequest}
      config={{
        id: "rr",
        label: "Request a referral",
        submitLabel: "Request a referral",
        success: {
          title: "Request received",
          body: "Thank you. We will look within the network and come back to you with trusted contacts.",
        },
        fields: [
          { name: "name", label: "Your name", type: "text", autoComplete: "name", width: "half" },
          { name: "phone", label: "Mobile number", type: "tel", hint: "10-digit Indian mobile", autoComplete: "tel-national", width: "half" },
          { name: "email", label: "Email", type: "email", autoComplete: "email", width: "half" },
          { name: "city", label: "City", type: "text", autoComplete: "address-level2", width: "half" },
          { name: "need", label: "What are you looking for?", type: "select", options: referralNeeds },
          {
            name: "details",
            label: "Tell us more",
            type: "textarea",
            hint: "e.g. a packaging supplier in Indore for 5,000 units a month",
            maxLength: 600,
          },
          { name: "consent", label: "I agree to be contacted by My Yuvan about this request.", type: "consent" },
        ],
      }}
    />
  );
}
