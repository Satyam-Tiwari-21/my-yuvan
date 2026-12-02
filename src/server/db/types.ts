export const submissionStatuses = ["new", "in_progress", "done", "archived"] as const;
export type SubmissionStatus = (typeof submissionStatuses)[number];

export type Submission = {
  id: string;
  reference: string;
  kind: string;
  status: SubmissionStatus;
  payload: Record<string, unknown>;
  sensitive: boolean;
  consentVersion: string;
  createdAt: string;
  updatedAt: string;
};

export type SubmissionNote = {
  id: string;
  submissionId: string;
  author: string;
  body: string;
  createdAt: string;
};

export type StaffRecord = {
  id: string;
  email: string;
  name: string;
  roles: string[];
  active: boolean;
  passwordHash: string;
  lastLoginAt: string | null;
};

/** Membership lifecycle for a membership application. */
export const membershipStages = ["applied", "review", "approved", "declined"] as const;
export type MembershipStage = (typeof membershipStages)[number];
export const feeStatuses = ["pending", "paid", "waived"] as const;
export type FeeStatus = (typeof feeStatuses)[number];

export type MembershipRecord = {
  submissionId: string;
  stage: MembershipStage;
  memberNumber: string | null;
  chapter: string | null;
  /** YYYY-MM-DD */
  validUntil: string | null;
  feeStatus: FeeStatus;
  /** When the review call is booked (ISO date-time), if known. */
  reviewAt: string | null;
  updatedAt: string;
};

export type MembershipUpdate = {
  stage: MembershipStage;
  chapter: string | null;
  validUntil: string | null;
  feeStatus: FeeStatus;
  reviewAt: string | null;
};

/** A server-side key/value setting. `updatedAt` is an ISO date-time. */
export type SettingRecord = { value: string; updatedAt: string };

export type OtpRecord = { phone: string; codeHash: string; expiresAt: string; attempts: number };

/** What we keep after a permanent deletion: no personal data, only the fact it happened. */
export type DeletionRecord = {
  reference: string;
  kind: string;
  deletedBy: string;
  reason: string;
};

export type NewSubmission = {
  reference: string;
  kind: string;
  payload: Record<string, unknown>;
  sensitive: boolean;
  consentVersion: string;
};

export type SubmissionFilter = {
  kinds: string[];
  status?: SubmissionStatus;
  search?: string;
  limit?: number;
};

/** Storage contract. Implemented by the local SQLite stand-in and by Supabase. */
export interface Store {
  createSubmission(input: NewSubmission): Promise<Submission>;
  listSubmissions(filter: SubmissionFilter): Promise<Submission[]>;
  /** Totals and "new" counts per kind, limited to the given kinds. */
  countByKind(kinds: string[]): Promise<Record<string, { total: number; fresh: number }>>;
  getSubmission(id: string): Promise<Submission | null>;
  updateStatus(id: string, status: SubmissionStatus): Promise<void>;
  addNote(submissionId: string, author: string, body: string): Promise<void>;
  listNotes(submissionId: string): Promise<SubmissionNote[]>;
  findStaffByEmail(email: string): Promise<StaffRecord | null>;
  findStaffById(id: string): Promise<StaffRecord | null>;
  touchStaffLogin(id: string): Promise<void>;
  /** Permanently delete a submission and its notes, and record the deletion (without personal data). */
  deleteSubmission(id: string, record: DeletionRecord): Promise<void>;

  /* Members (Phase 2): dashboard and application status. */
  /** Every submission made with this (normalised, 10-digit) mobile number, newest first. */
  listSubmissionsByPhone(phone: string): Promise<Submission[]>;
  getMembership(submissionId: string): Promise<MembershipRecord | null>;
  /** Create or update; assigns the next member number the first time a membership is approved. */
  saveMembership(submissionId: string, update: MembershipUpdate): Promise<MembershipRecord>;
  saveOtp(phone: string, codeHash: string, expiresAt: string): Promise<void>;
  getOtp(phone: string): Promise<OtpRecord | null>;
  bumpOtpAttempts(phone: string): Promise<void>;
  deleteOtp(phone: string): Promise<void>;

  /* Small server-side settings, e.g. the auto-renewed Instagram access token. */
  getSetting(key: string): Promise<SettingRecord | null>;
  saveSetting(key: string, value: string): Promise<void>;
}
