import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function AdminLoginPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col px-5 py-16 sm:py-24">
      <p className="font-script text-3xl text-coral-strong">Team area</p>
      <h1 className="heading-display mt-2 text-3xl text-teal-deep">Staff sign in</h1>
      <p className="mt-3 text-sm text-ink-soft">
        For the My Yuvan team only. Accounts are created by an administrator.
      </p>
      <div className="mt-8 rounded-3xl bg-white p-6 shadow-lift sm:p-8">
        <LoginForm />
      </div>
    </main>
  );
}
