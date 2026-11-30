"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { useForm, useWatch, type FieldValues, type Resolver } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/Button";
import {
  Checkbox,
  ConsentCheckbox,
  Field,
  Fieldset,
  FormError,
  FormSuccess,
  Input,
  Select,
  Textarea,
} from "@/components/ui/Form";
import type { ApiResult } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useSubmission } from "@/lib/useSubmission";

/**
 * Config-driven single-step form for simple enquiry/interest forms.
 * Validation lives in a Zod schema; layout lives in a plain field list.
 * Multi-step or highly custom forms (membership, biodata) keep their own components.
 */

export type FormField = {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "url" | "date" | "textarea" | "select" | "checkboxes" | "consent";
  options?: ReadonlyArray<string>;
  placeholder?: string;
  hint?: string;
  optional?: boolean;
  autoComplete?: string;
  /** "half" fields pair up side by side from 640px. */
  width?: "half" | "full";
  /** Only show when another field has a value (select) or includes it (checkboxes). */
  showIf?: { field: string; is?: string; includes?: string };
  rows?: number;
  maxLength?: number;
};

export type FormConfig = {
  /** Prefix for element ids; must be unique on the page. */
  id: string;
  label: string;
  fields: FormField[];
  submitLabel: string;
  success: { title: string; body: ReactNode };
  intro?: ReactNode;
  footnote?: ReactNode;
};

export function ConfigForm<S extends z.ZodType>({
  schema,
  submit,
  config,
}: {
  schema: S;
  submit: (data: z.output<S>) => Promise<ApiResult>;
  config: FormConfig;
}) {
  const { reference, error, successRef, run } = useSubmission(submit);

  const defaultValues = Object.fromEntries(
    config.fields.map((f) => [f.name, f.type === "checkboxes" ? [] : f.type === "consent" ? false : ""]),
  );

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FieldValues>({
    // The schema is generic here, so the resolver is widened to plain field values.
    resolver: zodResolver(schema as never) as unknown as Resolver<FieldValues>,
    defaultValues,
  });
  const values = useWatch({ control });

  if (reference) {
    return (
      <FormSuccess title={config.success.title} headingRef={successRef}>
        <div>{config.success.body}</div>
        <p className="mt-3 text-sm">
          Reference <strong className="text-teal-deep">{reference}</strong>
        </p>
      </FormSuccess>
    );
  }

  const visible = (f: FormField) => {
    if (!f.showIf) return true;
    const v = values?.[f.showIf.field];
    if (f.showIf.is !== undefined) return v === f.showIf.is;
    if (f.showIf.includes !== undefined) return Array.isArray(v) && v.includes(f.showIf.includes);
    return Boolean(v);
  };

  const errorOf = (name: string) => (errors[name]?.message as string | undefined) ?? undefined;

  return (
    <form
      onSubmit={handleSubmit((d) => run(d as z.output<S>))}
      noValidate
      aria-label={config.label}
      className="space-y-5"
    >
      {config.intro}
      <div className="grid gap-5 sm:grid-cols-2">
        {config.fields.filter(visible).map((f) => {
          const id = `${config.id}-${f.name}`;
          const err = errorOf(f.name);
          const span = f.width === "half" ? "" : "sm:col-span-2";

          if (f.type === "consent") {
            return (
              <div key={f.name} className="sm:col-span-2">
                <ConsentCheckbox id={id} error={err} label={f.label} {...register(f.name)} />
              </div>
            );
          }

          if (f.type === "checkboxes") {
            return (
              <Fieldset key={f.name} legend={f.label} error={err} errorId={`${id}-error`} className="sm:col-span-2">
                <div className="grid gap-3 sm:grid-cols-2">
                  {f.options?.map((o) => (
                    <Checkbox
                      key={o}
                      id={`${id}-${o.replace(/\W+/g, "-").toLowerCase()}`}
                      value={o}
                      label={o}
                      invalid={!!err}
                      {...register(f.name)}
                    />
                  ))}
                </div>
              </Fieldset>
            );
          }

          return (
            <Field key={f.name} id={id} label={f.label} error={err} hint={f.hint} optional={f.optional} className={cn(span)}>
              {f.type === "textarea" ? (
                <Textarea
                  id={id}
                  rows={f.rows ?? 4}
                  maxLength={f.maxLength}
                  placeholder={f.placeholder}
                  invalid={!!err}
                  {...register(f.name)}
                />
              ) : f.type === "select" ? (
                <Select
                  id={id}
                  placeholder={f.placeholder ?? "Select one"}
                  options={f.options ?? []}
                  invalid={!!err}
                  {...register(f.name)}
                />
              ) : (
                <Input
                  id={id}
                  type={f.type}
                  inputMode={f.type === "tel" ? "tel" : undefined}
                  autoComplete={f.autoComplete}
                  placeholder={f.placeholder ?? (f.type === "tel" ? "98765 43210" : undefined)}
                  invalid={!!err}
                  {...register(f.name)}
                />
              )}
            </Field>
          );
        })}
      </div>
      <FormError message={error} />
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          config.submitLabel
        )}
      </Button>
      {config.footnote && <p className="text-xs text-ink-soft">{config.footnote}</p>}
    </form>
  );
}
