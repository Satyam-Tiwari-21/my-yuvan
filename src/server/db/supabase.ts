import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "../config";
import { nextMemberNumber } from "./memberNumber";
import type {
  DeletionRecord,
  FeeStatus,
  GalleryItem,
  MembershipRecord,
  MembershipStage,
  PaymentRecord,
  PaymentStatus,
  StaffRecord,
  Store,
  Submission,
  SubmissionNote,
  SubmissionStatus,
} from "./types";

/**
 * SUPABASE STORE (production).
 * Uses the service-role key on the server only. Row Level Security is enabled on
 * every table with no public policies (see supabase/migrations/0001_foundation.sql),
 * so the public anon key can never read submissions.
 */

let client: SupabaseClient | null = null;
function db(): SupabaseClient {
  if (!client) {
    client = createClient(env.supabaseUrl, env.supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

type Row = Record<string, unknown>;

/** Public Storage bucket for gallery photos (created by supabase/migrations/0005_gallery.sql). */
const GALLERY_BUCKET = "gallery";

const toSubmission = (r: Row): Submission => ({
  id: String(r.id),
  reference: String(r.reference),
  kind: String(r.kind),
  status: r.status as SubmissionStatus,
  payload: (r.payload ?? {}) as Record<string, unknown>,
  sensitive: Boolean(r.sensitive),
  consentVersion: String(r.consent_version),
  createdAt: String(r.created_at),
  updatedAt: String(r.updated_at),
});

const toStaff = (r: Row): StaffRecord => ({
  id: String(r.id),
  email: String(r.email),
  name: String(r.name),
  roles: (r.roles as string[]) ?? [],
  active: Boolean(r.active),
  passwordHash: String(r.password_hash),
  lastLoginAt: r.last_login_at ? String(r.last_login_at) : null,
});

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(`Supabase: ${res.error.message}`);
  return res.data;
}

export const supabaseStore: Store = {
  async createSubmission(input) {
    const row = check(
      await db()
        .from("submissions")
        .insert({
          reference: input.reference,
          kind: input.kind,
          payload: input.payload,
          sensitive: input.sensitive,
          consent_version: input.consentVersion,
        })
        .select()
        .single(),
    );
    return toSubmission(row as Row);
  },

  async listSubmissions({ kinds, status, search, limit = 200 }) {
    if (kinds.length === 0) return [];
    let q = db().from("submissions").select("*").in("kind", kinds).order("created_at", { ascending: false }).limit(limit);
    q = status ? q.eq("status", status) : q.neq("status", "archived");
    if (search) q = q.ilike("search_text", `%${search.toLowerCase()}%`);
    return (check(await q) as Row[]).map(toSubmission);
  },

  async countByKind(kinds) {
    if (kinds.length === 0) return {};
    const rows = check(
      await db().from("submissions").select("kind,status").in("kind", kinds).neq("status", "archived"),
    ) as Row[];
    const out: Record<string, { total: number; fresh: number }> = {};
    for (const r of rows) {
      const k = String(r.kind);
      out[k] ??= { total: 0, fresh: 0 };
      out[k].total++;
      if (r.status === "new") out[k].fresh++;
    }
    return out;
  },

  async getSubmission(id) {
    const row = check(await db().from("submissions").select("*").eq("id", id).maybeSingle());
    return row ? toSubmission(row as Row) : null;
  },

  async updateStatus(id, status) {
    check(await db().from("submissions").update({ status, updated_at: new Date().toISOString() }).eq("id", id));
  },

  async addNote(submissionId, author, body) {
    check(await db().from("submission_notes").insert({ submission_id: submissionId, author, body }));
  },

  async listNotes(submissionId) {
    const rows = check(
      await db().from("submission_notes").select("*").eq("submission_id", submissionId).order("created_at"),
    ) as Row[];
    return rows.map(
      (r): SubmissionNote => ({
        id: String(r.id),
        submissionId: String(r.submission_id),
        author: String(r.author),
        body: String(r.body),
        createdAt: String(r.created_at),
      }),
    );
  },

  async findStaffByEmail(email) {
    const row = check(await db().from("staff").select("*").eq("email", email.trim().toLowerCase()).maybeSingle());
    return row ? toStaff(row as Row) : null;
  },

  async findStaffById(id) {
    const row = check(await db().from("staff").select("*").eq("id", id).maybeSingle());
    return row ? toStaff(row as Row) : null;
  },

  async touchStaffLogin(id) {
    check(await db().from("staff").update({ last_login_at: new Date().toISOString() }).eq("id", id));
  },

  async deleteSubmission(id, record: DeletionRecord) {
    // Notes are removed by ON DELETE CASCADE. Postgres reclaims the space via autovacuum.
    check(await db().from("submissions").delete().eq("id", id));
    check(
      await db().from("deletion_log").insert({
        reference: record.reference,
        kind: record.kind,
        deleted_by: record.deletedBy,
        reason: record.reason,
      }),
    );
  },

  async listSubmissionsByPhone(phone) {
    const rows = check(
      await db().from("submissions").select("*").eq("payload->>phone", phone).order("created_at", { ascending: false }).limit(100),
    ) as Row[];
    return rows.map(toSubmission);
  },

  async listSubmissionsByEmail(email) {
    // ILIKE without wildcards: a case-insensitive exact match. Escape % _ \ so an address can't act as a pattern.
    const exact = email.trim().toLowerCase().replace(/[\\%_]/g, (c) => `\\${c}`);
    const rows = check(
      await db().from("submissions").select("*").ilike("payload->>email", exact).order("created_at", { ascending: false }).limit(100),
    ) as Row[];
    return rows.map(toSubmission);
  },

  async getMembership(submissionId) {
    const row = check(await db().from("memberships").select("*").eq("submission_id", submissionId).maybeSingle());
    return row ? toMembership(row as Row) : null;
  },

  async saveMembership(submissionId, u) {
    const existing = await this.getMembership(submissionId);
    let memberNumber = existing?.memberNumber ?? null;
    if (!memberNumber && u.stage === "approved") {
      const last = check(
        await db()
          .from("memberships")
          .select("member_number")
          .not("member_number", "is", null)
          .order("member_number", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ) as Row | null;
      memberNumber = nextMemberNumber((last?.member_number as string | undefined) ?? null);
    }
    const row = check(
      await db()
        .from("memberships")
        .upsert({
          submission_id: submissionId,
          stage: u.stage,
          member_number: memberNumber,
          chapter: u.chapter,
          valid_until: u.validUntil,
          fee_status: u.feeStatus,
          review_at: u.reviewAt,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single(),
    );
    return toMembership(row as Row);
  },

  async saveOtp(phone, codeHash, expiresAt) {
    check(
      await db()
        .from("member_otps")
        .upsert({ phone, code_hash: codeHash, expires_at: expiresAt, attempts: 0, created_at: new Date().toISOString() }),
    );
  },

  async getOtp(phone) {
    const r = check(await db().from("member_otps").select("*").eq("phone", phone).maybeSingle()) as Row | null;
    return r
      ? { phone: String(r.phone), codeHash: String(r.code_hash), expiresAt: String(r.expires_at), attempts: Number(r.attempts) }
      : null;
  },

  async bumpOtpAttempts(phone) {
    const current = await this.getOtp(phone);
    if (current) check(await db().from("member_otps").update({ attempts: current.attempts + 1 }).eq("phone", phone));
  },

  async deleteOtp(phone) {
    check(await db().from("member_otps").delete().eq("phone", phone));
  },

  async createPayment(input) {
    const row = check(
      await db()
        .from("payments")
        .insert({
          order_id: input.orderId,
          submission_id: input.submissionId,
          purpose: input.purpose,
          amount: input.amount,
          currency: input.currency,
        })
        .select("*")
        .single(),
    );
    return toPayment(row as Row);
  },

  async getPayment(orderId) {
    const r = check(await db().from("payments").select("*").eq("order_id", orderId).maybeSingle()) as Row | null;
    return r ? toPayment(r) : null;
  },

  async listPayments(submissionId) {
    const rows = check(
      await db().from("payments").select("*").eq("submission_id", submissionId).order("created_at", { ascending: false }),
    ) as Row[];
    return rows.map(toPayment);
  },

  async markPaymentPaid(orderId, paymentId, method) {
    // Conditional update: only the first caller sees a row come back.
    const rows = check(
      await db()
        .from("payments")
        .update({ status: "paid", payment_id: paymentId, method, paid_at: new Date().toISOString() })
        .eq("order_id", orderId)
        .eq("status", "created")
        .select("order_id"),
    ) as Row[];
    return rows.length > 0;
  },

  async listGalleryItems() {
    const rows = check(await db().from("gallery_items").select("*").order("created_at", { ascending: false })) as Row[];
    return rows.map(toGalleryItem);
  },

  async getGalleryItem(id) {
    const r = check(await db().from("gallery_items").select("*").eq("id", id).maybeSingle()) as Row | null;
    return r ? toGalleryItem(r) : null;
  },

  async createGalleryItem(input) {
    const row = check(
      await db()
        .from("gallery_items")
        .insert({
          event_slug: input.eventSlug,
          kind: input.kind,
          src: input.src,
          thumb: input.thumb,
          caption: input.caption,
          tenure: input.tenure,
          width: input.width,
          height: input.height,
          created_by: input.createdBy,
        })
        .select("*")
        .single(),
    );
    return toGalleryItem(row as Row);
  },

  async deleteGalleryItem(id) {
    check(await db().from("gallery_items").delete().eq("id", id));
  },

  async setGalleryTenure(id, tenure) {
    check(await db().from("gallery_items").update({ tenure }).eq("id", id));
  },

  async putGalleryFile(path, data, contentType) {
    const { error } = await db()
      .storage.from(GALLERY_BUCKET)
      .upload(path, data, { contentType, cacheControl: "31536000", upsert: false });
    if (error) throw new Error(`Storage upload failed: ${error.message}`);
  },

  async removeGalleryFiles(paths) {
    if (paths.length === 0) return;
    const { error } = await db().storage.from(GALLERY_BUCKET).remove(paths);
    if (error) throw new Error(`Storage delete failed: ${error.message}`);
  },

  galleryFileUrl(path) {
    return `${env.supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/${GALLERY_BUCKET}/${path}`;
  },
};

const toMembership = (r: Row): MembershipRecord => ({
  submissionId: String(r.submission_id),
  stage: r.stage as MembershipStage,
  memberNumber: r.member_number ? String(r.member_number) : null,
  chapter: r.chapter ? String(r.chapter) : null,
  validUntil: r.valid_until ? String(r.valid_until).slice(0, 10) : null,
  feeStatus: r.fee_status as FeeStatus,
  reviewAt: r.review_at ? String(r.review_at) : null,
  updatedAt: String(r.updated_at),
});

const toPayment = (r: Row): PaymentRecord => ({
  orderId: String(r.order_id),
  submissionId: String(r.submission_id),
  purpose: "membership",
  amount: Number(r.amount),
  currency: String(r.currency),
  status: r.status as PaymentStatus,
  paymentId: r.payment_id ? String(r.payment_id) : null,
  method: r.method ? String(r.method) : null,
  paidAt: r.paid_at ? String(r.paid_at) : null,
  createdAt: String(r.created_at),
});

const toGalleryItem = (r: Row): GalleryItem => ({
  id: String(r.id),
  eventSlug: String(r.event_slug),
  kind: r.kind === "video" ? "video" : "photo",
  src: String(r.src),
  thumb: r.thumb ? String(r.thumb) : null,
  caption: String(r.caption ?? ""),
  tenure: r.tenure ? String(r.tenure) : null,
  width: r.width == null ? null : Number(r.width),
  height: r.height == null ? null : Number(r.height),
  createdBy: String(r.created_by),
  createdAt: String(r.created_at),
});
