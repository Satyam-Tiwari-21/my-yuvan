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

/**
 * Event gallery: an uploaded photo (files in storage) or a linked video (YouTube/Instagram URL).
 * `eventSlug` is a slug from data/events.ts, or "general" for photos not tied to one event.
 */
export type GalleryItem = {
  id: string;
  eventSlug: string;
  kind: "photo" | "video";
  /** Photo: storage path of the full-size image. Video: the YouTube/Instagram URL. */
  src: string;
  /** Photo: storage path of the small grid image. Video: null. */
  thumb: string | null;
  caption: string;
  /** Club tenure the photo/video is from, e.g. "2023-2024" (see lib/tenure.ts). Null if not set. */
  tenure: string | null;
  width: number | null;
  height: number | null;
  createdBy: string;
  createdAt: string;
};

export type NewGalleryItem = Omit<GalleryItem, "id" | "createdAt">;

export type OtpRecord = { phone: string; codeHash: string; expiresAt: string; attempts: number };

/** An online payment through Razorpay: one row per Razorpay order we create. */
export const paymentStatuses = ["created", "paid"] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];
export type PaymentPurpose = "membership";

export type PaymentRecord = {
  /** Razorpay order id (order_…). */
  orderId: string;
  submissionId: string;
  purpose: PaymentPurpose;
  /** In paise (₹1 = 100). */
  amount: number;
  currency: string;
  status: PaymentStatus;
  /** Razorpay payment id (pay_…), once paid. */
  paymentId: string | null;
  method: string | null;
  paidAt: string | null;
  createdAt: string;
};

export type NewPayment = Pick<PaymentRecord, "orderId" | "submissionId" | "purpose" | "amount" | "currency">;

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
  /** Every submission made with this email address (matched without regard to case), newest first. */
  listSubmissionsByEmail(email: string): Promise<Submission[]>;
  getMembership(submissionId: string): Promise<MembershipRecord | null>;
  /** Create or update; assigns the next member number the first time a membership is approved. */
  saveMembership(submissionId: string, update: MembershipUpdate): Promise<MembershipRecord>;
  saveOtp(phone: string, codeHash: string, expiresAt: string): Promise<void>;
  getOtp(phone: string): Promise<OtpRecord | null>;
  bumpOtpAttempts(phone: string): Promise<void>;
  deleteOtp(phone: string): Promise<void>;

  /* Online payments (Razorpay). */
  createPayment(input: NewPayment): Promise<PaymentRecord>;
  getPayment(orderId: string): Promise<PaymentRecord | null>;
  /** Newest first. */
  listPayments(submissionId: string): Promise<PaymentRecord[]>;
  /**
   * Mark an order paid. Returns true only for the call that changed it from "created",
   * so the browser and the webhook can both report the same payment without doubling up.
   */
  markPaymentPaid(orderId: string, paymentId: string, method: string | null): Promise<boolean>;

  /* Event gallery. Files live in local .data/gallery or the Supabase "gallery" bucket. */
  listGalleryItems(): Promise<GalleryItem[]>;
  getGalleryItem(id: string): Promise<GalleryItem | null>;
  createGalleryItem(input: NewGalleryItem): Promise<GalleryItem>;
  deleteGalleryItem(id: string): Promise<void>;
  setGalleryTenure(id: string, tenure: string | null): Promise<void>;
  putGalleryFile(path: string, data: Uint8Array, contentType: string): Promise<void>;
  removeGalleryFiles(paths: string[]): Promise<void>;
  /** Public URL a browser can load the stored file from. */
  galleryFileUrl(path: string): string;
}
