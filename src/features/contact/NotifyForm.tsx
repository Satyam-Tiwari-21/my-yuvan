"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BellRing, CheckCircle2, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { FieldError } from "@/components/ui/Form";
import { submitNotifyRequest } from "@/lib/api";
import { notifySchema, type NotifyInput, type NotifyRequest } from "./schema";

/** Single-field "Get notified" email capture for coming-soon pages (on dark backgrounds). */
export function NotifyForm({ topic, topicLabel }: { topic: string; topicLabel: string }) {
  const [done, setDone] = useState(false);
  const id = useId();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NotifyInput, unknown, NotifyRequest>({
    resolver: zodResolver(notifySchema),
    defaultValues: { email: "", topic },
  });

  const onSubmit = handleSubmit(async (data) => {
    const res = await submitNotifyRequest(data);
    if (res.ok) setDone(true);
  });

  if (done) {
    return (
      <p role="status" className="inline-flex items-center gap-2.5 rounded-full bg-cream/10 px-6 py-3.5 text-cream">
        <CheckCircle2 className="size-5 text-saffron" aria-hidden />
        Thank you! We will email you when {topicLabel} launches.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto w-full max-w-lg">
      <label htmlFor={id} className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:rounded-full sm:bg-white sm:p-1.5 sm:shadow-lift">
        <input
          id={id}
          type="email"
          autoComplete="email"
          placeholder="Your email address"
          aria-invalid={!!errors.email || undefined}
          aria-describedby={errors.email ? `${id}-error` : undefined}
          className="min-w-0 flex-1 rounded-full bg-white px-5 py-3.5 text-base text-ink placeholder:text-ink/45 sm:py-2.5"
          {...register("email")}
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-coral-strong px-6 py-3.5 font-semibold text-white transition-colors hover:bg-[#a93826] disabled:opacity-60 sm:py-2.5"
        >
          {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <BellRing className="size-4" aria-hidden />}
          Get notified
        </button>
      </div>
      <div className="mt-2 text-left [&_p]:text-saffron">
        <FieldError id={`${id}-error`} message={errors.email?.message} />
      </div>
    </form>
  );
}
