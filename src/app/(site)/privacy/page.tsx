import Link from "next/link";
import { LegalPage } from "@/components/sections/LegalPage";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How My Yuvan collects, uses, protects and deletes the personal details you share through this website.",
  path: "/privacy",
});

/** Keep in sync with CONSENT_VERSION in src/lib/forms.ts when the policy changes. */
const UPDATED = "5 December 2026";

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated={UPDATED}>
      <section>
        <h2>Who we are</h2>
        <p className="mt-3">
          This website is run by {site.legalName}, {site.contact.city} (&quot;My Yuvan&quot;, &quot;we&quot;). If you
          have any question about your personal data, email <strong>{site.contact.email}</strong> or call{" "}
          <strong>{site.contact.phone}</strong>.
        </p>
      </section>

      <section>
        <h2>What we collect</h2>
        <p className="mt-3">We only collect what you type into our forms, and only what each form needs:</p>
        <ul className="mt-3">
          <li>
            <strong>Contact details</strong>: name, mobile number, email address and city, on every form.
          </li>
          <li>
            <strong>Membership, business, career and partnership forms</strong>: details such as your occupation,
            business, field of study, interests and what you are looking for.
          </li>
          <li>
            <strong>Matrimony biodata</strong>: details about the candidate and their family, such as date of birth,
            height, education, profession, family background, gotra and partner preferences. We treat this as sensitive.
          </li>
          <li>
            <strong>Welfare support requests</strong>: the type of help needed and a short description. We treat this as
            sensitive and ask you not to include medical reports or bank details.
          </li>
        </ul>
        <p className="mt-3">
          We do not use advertising trackers or analytics cookies. The only cookies are security cookies that keep our
          staff, and members who log in to check their application, signed in.
        </p>
      </section>

      <section>
        <h2>Why we use it</h2>
        <ul className="mt-3">
          <li>To reply to you and handle the request you made (an application, enquiry, registration or introduction).</li>
          <li>To run membership, events, matchmaking, mentoring, business introductions and welfare support.</li>
          <li>To keep records of the consent you gave and to keep the service secure.</li>
        </ul>
        <p className="mt-3">
          We use your details only for the purpose you shared them for. <strong>We never sell your data.</strong>
        </p>
      </section>

      <section>
        <h2>Who can see it</h2>
        <ul className="mt-3">
          <li>
            Only the members of our team who handle that kind of request. Matrimony biodata is seen only by the
            matchmaking team, and welfare requests only by the welfare committee.
          </li>
          <li>
            A matrimony profile is shared with another family only after verification and only with your consent.
          </li>
          <li>
            Trusted service providers that host this website and its database for us, under contract, and only to
            provide that service.
          </li>
          <li>
            If you pay your membership fee online, Razorpay processes the payment. Your card, UPI or bank details go
            straight to Razorpay; we never see or store them. We keep only the amount, the date, the payment method type
            and Razorpay&apos;s payment reference.
          </li>
          <li>
            To protect our forms from spam, we use Cloudflare Turnstile. When you submit a form it checks your browser
            for signs of automated abuse, using technical information such as your IP address and browser details, only
            for that check.
          </li>
          <li>Authorities, if the law requires it.</li>
        </ul>
      </section>

      <section>
        <h2>How we protect it</h2>
        <p className="mt-3">
          Information is sent over an encrypted (HTTPS) connection and stored in a secured database that only
          authorised staff can access through a password-protected admin area. Each staff member sees only the forms
          their role requires.
        </p>
      </section>

      <section>
        <h2>How long we keep it</h2>
        <p className="mt-3">
          We keep your details only as long as we need them for the purpose you shared them for, or as the law requires,
          and then delete them. You can ask us to delete them sooner at any time.
        </p>
      </section>

      <section>
        <h2>Your rights</h2>
        <p className="mt-3">Under India&apos;s Digital Personal Data Protection Act, 2023, you can:</p>
        <ul className="mt-3">
          <li>ask what personal data we hold about you and how we use it;</li>
          <li>ask us to correct or update it;</li>
          <li>ask us to delete it, or withdraw your consent;</li>
          <li>raise a complaint with us, and then with the Data Protection Board of India if it is not resolved.</li>
        </ul>
        <p className="mt-3">
          To use any of these rights, email <strong>{site.contact.email}</strong> or call{" "}
          <strong>{site.contact.phone}</strong>. Withdrawing consent stops future use; it does not affect what was done
          before.
        </p>
      </section>

      <section>
        <h2>Children</h2>
        <p className="mt-3">
          If you are under 18, please ask a parent or guardian to fill in any form with you. Matrimony biodata is
          accepted only for candidates of legal marriageable age.
        </p>
      </section>

      <section>
        <h2>Changes to this policy</h2>
        <p className="mt-3">
          If we change how we use personal data, we will update this page and the date above. Each form submission
          records which version of this policy it was made under. See also our{" "}
          <Link href="/terms" className="font-semibold text-saffron-deep underline">
            terms of use
          </Link>
          .
        </p>
      </section>
    </LegalPage>
  );
}
