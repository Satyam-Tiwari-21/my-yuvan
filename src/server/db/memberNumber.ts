/** "MYM-0007" → "MYM-0008". The first approved member is MYM-0001. */
export function nextMemberNumber(last: string | null): string {
  const n = last ? Number(last.replace(/\D/g, "")) + 1 : 1;
  return `MYM-${String(n).padStart(4, "0")}`;
}
