"use client";

import { useEffect, useRef, useState } from "react";
import type { ApiResult } from "./api";

/**
 * Shared submit state for single-step forms: calls an api.ts function, keeps the
 * reference number, surfaces errors, and moves focus to the success heading.
 */
export function useSubmission<T>(submitFn: (data: T) => Promise<ApiResult>) {
  const [reference, setReference] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (reference) successRef.current?.focus();
  }, [reference]);

  const run = async (data: T) => {
    setError(null);
    const res = await submitFn(data);
    if (res.ok) setReference(res.reference);
    else setError(res.error);
  };

  return { reference, error, successRef, run, reset: () => setReference(null) };
}
