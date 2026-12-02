/**
 * Club tenures (committee years), written "2023-2024". A tenure runs from April to the
 * following March, like the Indian financial year: tenure "2023-2024" is April 2023 – March 2024.
 * Change TENURE_START_MONTH if the club's year starts in a different month.
 */
export const FIRST_TENURE_START = 2022;
/** 1 = January … 12 = December. */
export const TENURE_START_MONTH = 4;

export const tenureLabel = (startYear: number) => `${startYear}-${startYear + 1}`;

/** Start year of a "2023-2024" tenure, or null if the text isn't one. */
export function tenureStartYear(tenure: string): number | null {
  const m = /^(\d{4})-(\d{4})$/.exec(tenure);
  if (!m) return null;
  const start = Number(m[1]);
  return Number(m[2]) === start + 1 ? start : null;
}

/** The tenure a date falls in. */
export function tenureFor(date: Date): string {
  const year = date.getFullYear();
  return tenureLabel(date.getMonth() + 1 >= TENURE_START_MONTH ? year : year - 1);
}

/** Every tenure from the first one to the current one, newest first. */
export function tenureOptions(now: Date): string[] {
  const current = tenureStartYear(tenureFor(now))!;
  const out: string[] = [];
  for (let y = current; y >= FIRST_TENURE_START; y--) out.push(tenureLabel(y));
  return out;
}

export const isTenureOption = (tenure: string, now: Date) => tenureOptions(now).includes(tenure);

/** Sort comparator: newest tenure first, items without a tenure last. */
export function compareTenureDesc(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return b.localeCompare(a);
}
