import Link from "next/link";
import { LegalPage } from "@/components/sections/LegalPage";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms of Use",
  description: "The terms for using the My Yuvan website and its forms.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="5 December 2026">
      <section>
        <h2>About these terms</h2>
        <p className="mt-3">
          These terms apply to your use of this website, run by {site.legalName}. By using the site or submitting a form,
          you agree to them. Please also read our{" "}
          <Link href="/privacy" className="font-semibold text-saffron-deep underline">
            privacy policy
          </Link>
          .
        </p>
      </section>

      <section>
        <h2>Information you give us</h2>
        <ul className="mt-3">
          <li>Please make sure the details you submit are true and up to date.</li>
          <li>
            If you submit details about someone else (for example a matrimony biodata for a family member), you confirm
            that they know about it and agree.
          </li>
          <li>Do not submit anything unlawful, misleading or that belongs to someone else.</li>
        </ul>
      </section>

      <section>
        <h2>Membership, events and services</h2>
        <ul className="mt-3">
          <li>Submitting an application does not guarantee membership. Every application is reviewed by our team.</li>
          <li>
            Nothing is charged when you apply. Once your membership is approved, you can pay the membership fee online
            from your account through our payment partner Razorpay, or as our team advises. No other payment is taken on
            this website. Refunds and cancellations follow our{" "}
            <Link href="/refunds" className="font-semibold text-saffron-deep underline">
              refund and cancellation policy
            </Link>
            .
          </li>
          <li>
            Event details, dates, venues and programmes may change. Information on the site is provided in good faith
            and may be updated without notice.
          </li>
          <li>
            Introductions (business, matrimony, mentoring) are made in good faith. Please use your own judgement before
            entering into any agreement with another person.
          </li>
        </ul>
      </section>

      <section>
        <h2>Content on this site</h2>
        <p className="mt-3">
          The text, design, illustrations and branding on this website belong to My Yuvan or are used with permission.
          Please do not copy them for commercial use without our written permission.
        </p>
      </section>

      <section>
        <h2>Limits of responsibility</h2>
        <p className="mt-3">
          We work hard to keep the site accurate and available, but we cannot promise it will always be error-free or
          uninterrupted. To the extent the law allows, we are not responsible for losses arising from use of the site.
        </p>
      </section>

      <section>
        <h2>Governing law</h2>
        <p className="mt-3">These terms are governed by the laws of India.</p>
      </section>

      <section>
        <h2>Contact</h2>
        <p className="mt-3">
          Questions about these terms? Email <strong>{site.contact.email}</strong> or call{" "}
          <strong>{site.contact.phone}</strong>.
        </p>
      </section>
    </LegalPage>
  );
}
