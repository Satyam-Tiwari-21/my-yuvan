import { AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";

/*
 * Form primitives. Designed to be spread with React Hook Form's register():
 *   <Field id="email" label="Email" error={errors.email?.message}>
 *     <Input id="email" type="email" invalid={!!errors.email} {...register("email")} />
 *   </Field>
 */

const control =
  "block w-full rounded-xl border bg-white px-4 py-3 text-base text-ink placeholder:text-ink/45 shadow-sm transition-colors focus:border-teal";

const controlState = (invalid?: boolean) =>
  invalid ? "border-coral-strong" : "border-teal-deep/20 hover:border-teal-deep/40";

export function Field({
  id,
  label,
  error,
  hint,
  optional,
  children,
  className,
}: {
  id: string;
  label: ReactNode;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-semibold text-teal-deep">
        {label}
        {optional && <span className="ml-1.5 font-normal text-ink-soft">(optional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-ink-soft">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="flex items-start gap-1.5 text-sm text-coral-strong">
      <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}

type ControlExtras = { invalid?: boolean; describedBy?: string };

const aria = (id: string | undefined, invalid?: boolean) => ({
  "aria-invalid": invalid || undefined,
  "aria-describedby": id ? (invalid ? `${id}-error` : `${id}-hint`) : undefined,
});

export function Input({ invalid, className, id, ...props }: ControlExtras & ComponentProps<"input">) {
  return <input id={id} className={cn(control, controlState(invalid), className)} {...aria(id, invalid)} {...props} />;
}

export function Textarea({ invalid, className, id, ...props }: ControlExtras & ComponentProps<"textarea">) {
  return (
    <textarea
      id={id}
      rows={4}
      className={cn(control, controlState(invalid), "resize-y", className)}
      {...aria(id, invalid)}
      {...props}
    />
  );
}

export function Select({
  invalid,
  className,
  id,
  placeholder,
  options,
  ...props
}: ControlExtras & { placeholder?: string; options: ReadonlyArray<string | { value: string; label: string }> } & ComponentProps<"select">) {
  return (
    <select
      id={id}
      className={cn(control, controlState(invalid), "appearance-none bg-[length:1.1rem] bg-[right_1rem_center] bg-no-repeat pr-10", className)}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2315332F' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
      }}
      {...aria(id, invalid)}
      {...props}
    >
      {placeholder !== undefined && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((o) => {
        const opt = typeof o === "string" ? { value: o, label: o } : o;
        return (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        );
      })}
    </select>
  );
}

/** Checkbox with its label to the right. */
export function Checkbox({
  label,
  id,
  invalid,
  className,
  ...props
}: { label: ReactNode; invalid?: boolean } & ComponentProps<"input">) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-xl border bg-white px-4 py-3 transition-colors has-[:checked]:border-teal has-[:checked]:bg-teal/5",
        invalid ? "border-coral-strong" : "border-teal-deep/15 hover:border-teal-deep/35",
        className,
      )}
    >
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-teal-deep"
        aria-invalid={invalid || undefined}
        {...props}
      />
      <span className="text-sm leading-snug text-ink">{label}</span>
    </label>
  );
}

/** Required-consent checkbox with its own inline error (e.g. "I agree to be contacted…"). */
export function ConsentCheckbox({
  id,
  error,
  label,
  ...props
}: { id: string; error?: string; label: ReactNode } & Omit<ComponentProps<"input">, "id">) {
  return (
    <div>
      <Checkbox id={id} label={label} invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...props} />
      <FieldError id={`${id}-error`} message={error} />
      <p className="mt-1.5 text-xs text-ink-soft">
        How we use and protect your details:{" "}
        <Link href="/privacy" target="_blank" className="underline hover:text-coral-strong">
          privacy policy
        </Link>
        .
      </p>
    </div>
  );
}

/** Wraps a group of checkboxes or radios with a legend and shared error. */
export function Fieldset({
  legend,
  error,
  errorId,
  children,
  className,
}: {
  legend: ReactNode;
  error?: string;
  errorId: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={cn("space-y-3", className)} aria-describedby={error ? errorId : undefined}>
      <legend className="mb-1 text-sm font-semibold text-teal-deep">{legend}</legend>
      {children}
      <FieldError id={errorId} message={error} />
    </fieldset>
  );
}

/** Success panel shown after a form submits. */
export function FormSuccess({
  title,
  children,
  headingRef,
}: {
  title: string;
  children?: ReactNode;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  return (
    <div className="rounded-3xl border border-teal/15 bg-white p-8 text-center shadow-soft sm:p-12" role="status">
      <CheckCircle2 aria-hidden className="mx-auto size-14 text-teal" strokeWidth={1.5} />
      <h3 ref={headingRef} tabIndex={-1} className="heading-display mt-5 text-2xl text-teal-deep focus:outline-none sm:text-3xl">
        {title}
      </h3>
      {children && <div className="mx-auto mt-4 max-w-md text-ink-soft">{children}</div>}
    </div>
  );
}

export function FormError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl bg-coral-strong/10 px-4 py-3 text-sm text-coral-strong">
      {message}
    </p>
  );
}
