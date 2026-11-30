"use client";

import { ConfigForm } from "@/components/ui/ConfigForm";
import { brandCategories, sponsorBudgets, sponsorInterests } from "@/data/houseOfBrands";
import { memberStatusOptions } from "@/features/business/schema";
import { submitBrandFeature, submitSponsorEnquiry } from "@/lib/api";
import { brandFeatureSchema, mediaKitOption, sponsorSchema } from "./schema";

export function SponsorForm() {
  return (
    <ConfigForm
      schema={sponsorSchema}
      submit={submitSponsorEnquiry}
      config={{
        id: "sp",
        label: "Sponsor or advertise",
        submitLabel: "Send enquiry",
        success: {
          title: "Thank you",
          body: "Our partnerships team will be in touch to discuss how we can work together.",
        },
        fields: [
          { name: "contactName", label: "Your name", type: "text", autoComplete: "name", width: "half" },
          { name: "designation", label: "Designation", type: "text", optional: true, autoComplete: "organization-title", width: "half" },
          { name: "company", label: "Company or brand", type: "text", autoComplete: "organization", width: "half" },
          { name: "city", label: "City", type: "text", autoComplete: "address-level2", width: "half" },
          { name: "phone", label: "Mobile number", type: "tel", hint: "10-digit Indian mobile", autoComplete: "tel-national", width: "half" },
          { name: "email", label: "Work email", type: "email", autoComplete: "email", width: "half" },
          { name: "interests", label: "What are you interested in? Choose all that apply.", type: "checkboxes", options: sponsorInterests },
          { name: "budget", label: "Indicative budget", type: "select", options: sponsorBudgets },
          { name: "message", label: "Anything else?", type: "textarea", optional: true, rows: 3, maxLength: 800 },
          { name: "mediaKit", label: "Media kit", type: "checkboxes", options: mediaKitOption, optional: true },
          { name: "consent", label: "I agree to be contacted by My Yuvan about partnership opportunities.", type: "consent" },
        ],
      }}
    />
  );
}

export function BrandFeatureForm() {
  return (
    <ConfigForm
      schema={brandFeatureSchema}
      submit={submitBrandFeature}
      config={{
        id: "bf",
        label: "Feature my brand",
        submitLabel: "Submit my brand",
        success: {
          title: "Brand received",
          body: "Thank you. Our team will review your brand and call you about being featured.",
        },
        fields: [
          { name: "founderName", label: "Your name", type: "text", autoComplete: "name", width: "half" },
          { name: "brandName", label: "Brand name", type: "text", autoComplete: "organization", width: "half" },
          { name: "phone", label: "Mobile number", type: "tel", hint: "10-digit Indian mobile", autoComplete: "tel-national", width: "half" },
          { name: "email", label: "Email", type: "email", autoComplete: "email", width: "half" },
          { name: "city", label: "City", type: "text", autoComplete: "address-level2", width: "half" },
          { name: "category", label: "Category", type: "select", options: brandCategories, width: "half" },
          { name: "description", label: "Tell us about your brand", type: "textarea", hint: "What you make, who it is for, and your story.", maxLength: 600 },
          { name: "link", label: "Website or Instagram", type: "url", optional: true, placeholder: "https://", width: "half" },
          { name: "memberStatus", label: "Are you a My Yuvan member?", type: "select", options: memberStatusOptions, width: "half" },
          { name: "consent", label: "I agree to be contacted by My Yuvan about featuring my brand.", type: "consent" },
        ],
      }}
    />
  );
}
