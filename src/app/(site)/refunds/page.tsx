import Link from "next/link";
import { LegalPage } from "@/components/sections/LegalPage";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";
import { formatINR } from "@/lib/utils";

export const metadata = pageMetadata({
  title: "Refund & Cancellation Policy",
  description: "When and how My Yuvan refunds the membership fee, and how to cancel your membership.",
  path: "/refunds",
});

/** Days after paying in which a member can cancel for a refund. */
const COOLING_OFF_DAYS = 7;

/**
 * The grievance officer for complaints (Consumer Protection (E-Commerce) Rules, 2020).
 * Fill in once the client names one; until then complaints go to the main contact.
 */
const grievanceOfficer: { name: string; email: string; phone: string } | null = null;

export default function RefundsPage() {
  const { joiningFee, annualFee } = site.membership;
  const { email, phone } = site.contact;
  const link = "font-semibold text-saffron-deep underline";
  const th = "border-b border-navy/15 px-3 py-2.5 text-left font-semibold text-navy";
  const td = "border-b border-navy/10 px-3 py-2.5 align-top";
  // Worked example for a part-year refund: 4 full months left.
  const exampleRefund = formatINR(Math.round((annualFee * 4) / 12));

  return (
    <LegalPage title="Refund & Cancellation Policy" updated="5 December 2026">
      <section>
        <h2>1. What this policy covers</h2>
        <p className="mt-3">
          This policy explains when and how {site.legalName} (&ldquo;My Yuvan&rdquo;, &ldquo;we&rdquo;) refunds payments
          made on this website, and how you can cancel your membership.
        </p>
        <ul className="mt-3">
          <li>
            It covers the <strong>membership fee</strong>: a one-time joining fee of {formatINR(joiningFee)} and an annual
            fee of {formatINR(annualFee)}, paid together ({formatINR(joiningFee + annualFee)}) after your membership is
            approved.
          </li>
          <li>Payments are processed by our payment partner, Razorpay. We never see or store your card, UPI or bank details.</li>
          <li>Nothing is charged when you apply. You are asked to pay only after our team has approved your membership.</li>
          <li>
            Event fees, sponsorships, brand partnerships and other services are not paid on this website. Their refund
            terms are agreed with you directly.
          </li>
        </ul>
      </section>

      <section>
        <h2>2. Cancelling your membership</h2>
        <p className="mt-3">
          You can cancel your membership at any time by calling or emailing us (see section 4). Whether you get money back
          depends on when you cancel:
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-navy/15 bg-white">
          <table className="w-full min-w-[520px] text-sm text-ink-soft">
            <thead>
              <tr>
                <th className={th}>When you cancel</th>
                <th className={th}>Joining fee ({formatINR(joiningFee)})</th>
                <th className={th}>Annual fee ({formatINR(annualFee)})</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={td}>Within {COOLING_OFF_DAYS} days of paying, and before using any member benefit</td>
                <td className={td}>Full refund</td>
                <td className={td}>Full refund</td>
              </tr>
              <tr>
                <td className={td}>Within {COOLING_OFF_DAYS} days of paying, after using a member benefit</td>
                <td className={td}>No refund</td>
                <td className={td}>Full refund</td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 align-top">More than {COOLING_OFF_DAYS} days after paying</td>
                <td className="px-3 py-2.5 align-top">No refund</td>
                <td className="px-3 py-2.5 align-top">No refund</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul className="mt-4">
          <li>
            <strong>Member benefits</strong> include attending a chapter meet-up or member event, receiving a business
            referral or introduction, and joining a member-only programme.
          </li>
          <li>
            After cancelling, your membership ends on the date we confirm the cancellation. Your member card is then no
            longer valid.
          </li>
          <li>Membership does not renew automatically. You are never charged again unless you choose to renew.</li>
        </ul>
      </section>

      <section>
        <h2>3. Other refunds</h2>
        <p className="mt-3">
          <strong>Payment errors.</strong> If you are charged twice for the same membership, or money leaves your account
          but the payment fails, we refund the extra or failed amount in full. You do not need to give a reason. Failed
          payments are often reversed automatically by your bank within 5 to 7 working days.
        </p>
        <p className="mt-3">
          <strong>If My Yuvan ends your membership without cause.</strong> If we close your chapter or stop offering
          membership before your membership ends, we refund the annual fee for the full months left. For example, if 4 full
          months are left, we refund 4/12 of {formatINR(annualFee)}, which is {exampleRefund}. The joining fee is not
          refunded.
        </p>
        <p className="mt-3">
          <strong>If your membership is ended for a breach of our terms.</strong> If we end your membership because you
          broke our{" "}
          <Link href="/terms" className={link}>
            Terms of Use
          </Link>{" "}
          or code of conduct (for example, misusing other members&apos; contact details or misrepresenting yourself), no
          refund is given.
        </p>
        <p className="mt-3">
          <strong>Changes to events or programmes.</strong> Changes to individual events, venues, dates or programmes are
          not a reason for a refund of the membership fee.
        </p>
      </section>

      <section>
        <h2>4. How to ask for a refund</h2>
        <ol className="mt-3 space-y-1.5 text-ink-soft">
          {[
            <>
              Email <strong className="text-navy">{email}</strong> or call <strong className="text-navy">{phone}</strong>{" "}
              from the mobile number you applied with.
            </>,
            <>
              Tell us your name, your member number or application reference, and the reason for the refund. If you have
              it, include the Razorpay payment ID from your payment receipt (it starts with &ldquo;pay_&rdquo;).
            </>,
            <>We confirm your request within 2 working days and give you a decision within 7 working days.</>,
            <>
              If the refund is approved, we send it through Razorpay to the same card, UPI account, bank account or wallet
              you paid with. We cannot refund to a different account.
            </>,
            <>The money usually reaches you within 5 to 7 working days after we send it, depending on your bank.</>,
          ].map((step, i) => (
            <li key={i} style={{ listStyleType: "decimal" }}>
              {step}
            </li>
          ))}
        </ol>
        <p className="mt-3">We email you the refund reference so you can follow it up with your bank if needed.</p>
      </section>

      <section>
        <h2>5. Contact, complaints and changes</h2>
        <p className="mt-3">
          <strong>Contact.</strong> {site.legalName}, {site.contact.city}. Email {email}, phone {phone}.
        </p>
        <p className="mt-3">
          <strong>Grievance officer.</strong>{" "}
          {grievanceOfficer ? (
            <>
              If you are unhappy with how we handled your refund, write to our grievance officer, {grievanceOfficer.name}, at{" "}
              {grievanceOfficer.email} or call {grievanceOfficer.phone}.
            </>
          ) : (
            <>
              If you are unhappy with how we handled your refund, email {email} with &ldquo;Grievance&rdquo; in the subject
              line.
            </>
          )}{" "}
          We acknowledge complaints within 48 hours and resolve them within one month.
        </p>
        <p className="mt-3">
          <strong>Chargebacks.</strong> Please contact us before raising a dispute with your bank. Most issues are resolved
          faster directly with us.
        </p>
        <p className="mt-3">
          <strong>Changes to this policy.</strong> We may update this policy. The version on this page at the time you paid
          applies to your payment.
        </p>
        <p className="mt-3">
          <strong>Governing law.</strong> This policy is governed by the laws of India. Courts in Indore, Madhya Pradesh
          have jurisdiction.
        </p>
      </section>
    </LegalPage>
  );
}
