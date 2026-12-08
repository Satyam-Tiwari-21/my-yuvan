import type { Metadata } from "next";
import { Container } from "@/components/ui/Section";
import { smsLoginAvailable } from "@/server/members/sms";
import { EmailLoginForm } from "./EmailLoginForm";
import { MemberLoginForm } from "./MemberLoginForm";

export const metadata: Metadata = {
  title: "Member login",
  description: "Check your membership application status and your requests with My Yuvan.",
  robots: { index: false, follow: false },
};

export default function MemberLoginPage() {
  return (
    <>
      <section className="bg-navy pt-16 pb-24 text-cream sm:pt-20">
        <Container className="max-w-xl text-center">
          <p className="eyebrow text-saffron">Welcome back</p>
          <h1 className="heading-display mt-2 text-3xl sm:text-5xl">Member login</h1>
          <p className="mx-auto mt-4 max-w-md text-cream/85">
            Check your application status, your membership card and your requests. Use the email address you gave us.
          </p>
        </Container>
      </section>
      <Container className="-mt-14 max-w-md pb-20">
        <div className="rounded-3xl bg-white p-6 shadow-lift sm:p-8">
          <EmailLoginForm />
          {smsLoginAvailable() && (
            <details className="mt-6 border-t border-navy/10 pt-5">
              <summary className="cursor-pointer text-center text-sm font-semibold text-navy-soft">
                Log in with your mobile number instead
              </summary>
              <div className="mt-5">
                <MemberLoginForm />
              </div>
            </details>
          )}
        </div>
      </Container>
    </>
  );
}
