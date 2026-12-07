/** Reasons an admin can give for a permanent deletion (stored in the deletion log). */
export const deletionReasons = [
  "Deletion requested by the person",
  "Duplicate or test entry",
  "No longer needed (retention)",
  "Other",
] as const;

/** Start of the note logged when a Google Drive link is emailed; the admin reads it to show "Link sent". */
export const DRIVE_LINK_SENT_NOTE = "Verified. Google Drive link emailed";
