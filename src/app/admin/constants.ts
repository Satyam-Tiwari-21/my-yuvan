/** Reasons an admin can give for a permanent deletion (stored in the deletion log). */
export const deletionReasons = [
  "Deletion requested by the person",
  "Duplicate or test entry",
  "No longer needed (retention)",
  "Other",
] as const;
