import "server-only";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { nextMemberNumber } from "./memberNumber";
import type {
  DeletionRecord,
  MembershipRecord,
  MembershipStage,
  FeeStatus,
  GalleryItem,
  PaymentRecord,
  PaymentStatus,
  StaffRecord,
  Store,
  Submission,
  SubmissionNote,
  SubmissionStatus,
} from "./types";

/**
 * LOCAL STAND-IN DATABASE (development only).
 * A SQLite file at .data/my-yuvan.db using Node's built-in `node:sqlite`.
 * Same tables as supabase/migrations/0001_foundation.sql, so switching to
 * Supabase is only a matter of setting environment variables.
 */

const DB_PATH = path.join(process.cwd(), ".data", "my-yuvan.db");
/** Gallery uploads in local development; served by app/media/gallery/[...path]/route.ts. */
export const LOCAL_GALLERY_DIR = path.join(process.cwd(), ".data", "gallery");

/** Resolve a gallery storage path inside LOCAL_GALLERY_DIR, refusing anything that escapes it. */
export function localGalleryFile(relPath: string): string | null {
  const full = path.resolve(LOCAL_GALLERY_DIR, relPath);
  return full.startsWith(LOCAL_GALLERY_DIR + path.sep) ? full : null;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  payload TEXT NOT NULL,
  sensitive INTEGER NOT NULL DEFAULT 0,
  consent_version TEXT NOT NULL,
  search_text TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS submissions_kind_idx ON submissions (kind, created_at DESC);
CREATE TABLE IF NOT EXISTS submission_notes (
  id TEXT PRIMARY KEY,
  submission_id TEXT NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS deletion_log (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL,
  kind TEXT NOT NULL,
  deleted_by TEXT NOT NULL,
  reason TEXT NOT NULL,
  deleted_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS memberships (
  submission_id TEXT PRIMARY KEY REFERENCES submissions(id) ON DELETE CASCADE,
  stage TEXT NOT NULL DEFAULT 'applied',
  member_number TEXT UNIQUE,
  chapter TEXT,
  valid_until TEXT,
  fee_status TEXT NOT NULL DEFAULT 'pending',
  review_at TEXT,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS member_otps (
  phone TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS staff (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  roles TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  last_login_at TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS gallery_items (
  id TEXT PRIMARY KEY,
  event_slug TEXT NOT NULL,
  kind TEXT NOT NULL,
  src TEXT NOT NULL,
  thumb TEXT,
  caption TEXT NOT NULL DEFAULT '',
  tenure TEXT,
  width INTEGER,
  height INTEGER,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS gallery_items_created_idx ON gallery_items (created_at DESC);
CREATE TABLE IF NOT EXISTS payments (
  order_id TEXT PRIMARY KEY,
  submission_id TEXT NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL,
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'created',
  payment_id TEXT UNIQUE,
  method TEXT,
  paid_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS payments_submission_idx ON payments (submission_id, created_at DESC);
`;

type Row = Record<string, unknown>;

/** Bump when SCHEMA changes so an already-open dev connection re-applies it. */
const SCHEMA_VERSION = 7;

/** Columns added after a table first shipped: CREATE TABLE IF NOT EXISTS won't add them to an existing file. */
function migrate(db: DatabaseSync) {
  const cols = db.prepare("PRAGMA table_info(gallery_items)").all() as Row[];
  if (!cols.some((c) => c.name === "tenure")) db.exec("ALTER TABLE gallery_items ADD COLUMN tenure TEXT");
  db.exec("CREATE INDEX IF NOT EXISTS gallery_items_tenure_idx ON gallery_items (tenure)");
}

function open(): DatabaseSync {
  const g = globalThis as unknown as { __myYuvanDb?: DatabaseSync; __myYuvanDbVersion?: number };
  if (g.__myYuvanDb && g.__myYuvanDbVersion !== SCHEMA_VERSION) {
    g.__myYuvanDb.exec(SCHEMA); // all statements are IF NOT EXISTS, so this is safe to repeat
    migrate(g.__myYuvanDb);
    g.__myYuvanDb.exec("PRAGMA secure_delete = ON;");
    g.__myYuvanDbVersion = SCHEMA_VERSION;
  }
  if (!g.__myYuvanDb) {
    mkdirSync(path.dirname(DB_PATH), { recursive: true });
    const db = new DatabaseSync(DB_PATH);
    // secure_delete overwrites deleted rows with zeros, so permanently deleted data
    // does not linger in free space inside the file.
    db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA secure_delete = ON;");
    db.exec(SCHEMA);
    migrate(db);
    g.__myYuvanDb = db; // reuse across hot reloads
    g.__myYuvanDbVersion = SCHEMA_VERSION;
  }
  return g.__myYuvanDb;
}

const toSubmission = (r: Row): Submission => ({
  id: String(r.id),
  reference: String(r.reference),
  kind: String(r.kind),
  status: r.status as SubmissionStatus,
  payload: JSON.parse(String(r.payload)),
  sensitive: Number(r.sensitive) === 1,
  consentVersion: String(r.consent_version),
  createdAt: String(r.created_at),
  updatedAt: String(r.updated_at),
});

const toStaff = (r: Row): StaffRecord => ({
  id: String(r.id),
  email: String(r.email),
  name: String(r.name),
  roles: JSON.parse(String(r.roles)),
  active: Number(r.active) === 1,
  passwordHash: String(r.password_hash),
  lastLoginAt: r.last_login_at ? String(r.last_login_at) : null,
});

const placeholders = (n: number) => Array.from({ length: n }, () => "?").join(",");

export const localStore: Store = {
  async createSubmission(input) {
    const db = open();
    const now = new Date().toISOString();
    const row = {
      id: randomUUID(),
      ...input,
      status: "new" as const,
      createdAt: now,
      updatedAt: now,
    };
    db.prepare(
      `INSERT INTO submissions (id, reference, kind, status, payload, sensitive, consent_version, search_text, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      row.id,
      row.reference,
      row.kind,
      row.status,
      JSON.stringify(row.payload),
      row.sensitive ? 1 : 0,
      row.consentVersion,
      `${row.reference} ${JSON.stringify(row.payload)}`.toLowerCase(),
      now,
      now,
    );
    return { ...row };
  },

  async listSubmissions({ kinds, status, search, limit = 200 }) {
    if (kinds.length === 0) return [];
    const db = open();
    const where = [`kind IN (${placeholders(kinds.length)})`];
    const args: (string | number)[] = [...kinds];
    if (status) {
      where.push("status = ?");
      args.push(status);
    } else {
      where.push("status != 'archived'");
    }
    if (search) {
      where.push("search_text LIKE ?");
      args.push(`%${search.toLowerCase()}%`);
    }
    args.push(limit);
    const rows = db
      .prepare(`SELECT * FROM submissions WHERE ${where.join(" AND ")} ORDER BY created_at DESC LIMIT ?`)
      .all(...args) as Row[];
    return rows.map(toSubmission);
  },

  async countByKind(kinds) {
    if (kinds.length === 0) return {};
    const rows = open()
      .prepare(
        `SELECT kind, COUNT(*) AS total, SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS fresh
         FROM submissions WHERE kind IN (${placeholders(kinds.length)}) AND status != 'archived' GROUP BY kind`,
      )
      .all(...kinds) as Row[];
    return Object.fromEntries(rows.map((r) => [String(r.kind), { total: Number(r.total), fresh: Number(r.fresh) }]));
  },

  async getSubmission(id) {
    const r = open().prepare("SELECT * FROM submissions WHERE id = ?").get(id) as Row | undefined;
    return r ? toSubmission(r) : null;
  },

  async updateStatus(id, status) {
    open().prepare("UPDATE submissions SET status = ?, updated_at = ? WHERE id = ?").run(status, new Date().toISOString(), id);
  },

  async addNote(submissionId, author, body) {
    open()
      .prepare("INSERT INTO submission_notes (id, submission_id, author, body, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(randomUUID(), submissionId, author, body, new Date().toISOString());
  },

  async listNotes(submissionId) {
    const rows = open()
      .prepare("SELECT * FROM submission_notes WHERE submission_id = ? ORDER BY created_at ASC")
      .all(submissionId) as Row[];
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
    const r = open().prepare("SELECT * FROM staff WHERE email = ?").get(email.trim().toLowerCase()) as Row | undefined;
    return r ? toStaff(r) : null;
  },

  async findStaffById(id) {
    const r = open().prepare("SELECT * FROM staff WHERE id = ?").get(id) as Row | undefined;
    return r ? toStaff(r) : null;
  },

  async touchStaffLogin(id) {
    open().prepare("UPDATE staff SET last_login_at = ? WHERE id = ?").run(new Date().toISOString(), id);
  },

  async deleteSubmission(id, record: DeletionRecord) {
    const db = open();
    db.exec("BEGIN");
    try {
      db.prepare("DELETE FROM submission_notes WHERE submission_id = ?").run(id);
      db.prepare("DELETE FROM memberships WHERE submission_id = ?").run(id);
      db.prepare("DELETE FROM payments WHERE submission_id = ?").run(id);
      db.prepare("DELETE FROM submissions WHERE id = ?").run(id);
      db.prepare(
        "INSERT INTO deletion_log (id, reference, kind, deleted_by, reason, deleted_at) VALUES (?, ?, ?, ?, ?, ?)",
      ).run(randomUUID(), record.reference, record.kind, record.deletedBy, record.reason, new Date().toISOString());
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
    // Fold the write-ahead log back into the main file so no copy of the old row remains there.
    db.exec("PRAGMA wal_checkpoint(TRUNCATE);");
  },

  async listSubmissionsByPhone(phone) {
    const rows = open()
      .prepare("SELECT * FROM submissions WHERE json_extract(payload, '$.phone') = ? ORDER BY created_at DESC LIMIT 100")
      .all(phone) as Row[];
    return rows.map(toSubmission);
  },

  async listSubmissionsByEmail(email) {
    const rows = open()
      .prepare(
        "SELECT * FROM submissions WHERE lower(trim(json_extract(payload, '$.email'))) = ? ORDER BY created_at DESC LIMIT 100",
      )
      .all(email.trim().toLowerCase()) as Row[];
    return rows.map(toSubmission);
  },

  async getMembership(submissionId) {
    const r = open().prepare("SELECT * FROM memberships WHERE submission_id = ?").get(submissionId) as Row | undefined;
    return r ? toMembership(r) : null;
  },

  async saveMembership(submissionId, u) {
    const db = open();
    const now = new Date().toISOString();
    const existing = db.prepare("SELECT member_number FROM memberships WHERE submission_id = ?").get(submissionId) as
      | Row
      | undefined;
    let memberNumber = (existing?.member_number as string | null | undefined) ?? null;
    if (!memberNumber && u.stage === "approved") {
      const last = db
        .prepare("SELECT member_number FROM memberships WHERE member_number IS NOT NULL ORDER BY member_number DESC LIMIT 1")
        .get() as Row | undefined;
      memberNumber = nextMemberNumber((last?.member_number as string | undefined) ?? null);
    }
    db.prepare(
      `INSERT INTO memberships (submission_id, stage, member_number, chapter, valid_until, fee_status, review_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(submission_id) DO UPDATE SET stage = excluded.stage, member_number = excluded.member_number,
         chapter = excluded.chapter, valid_until = excluded.valid_until, fee_status = excluded.fee_status,
         review_at = excluded.review_at, updated_at = excluded.updated_at`,
    ).run(submissionId, u.stage, memberNumber, u.chapter, u.validUntil, u.feeStatus, u.reviewAt, now);
    return (await this.getMembership(submissionId))!;
  },

  async saveOtp(phone, codeHash, expiresAt) {
    open()
      .prepare(
        `INSERT INTO member_otps (phone, code_hash, expires_at, attempts, created_at) VALUES (?, ?, ?, 0, ?)
         ON CONFLICT(phone) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0, created_at = excluded.created_at`,
      )
      .run(phone, codeHash, expiresAt, new Date().toISOString());
  },

  async getOtp(phone) {
    const r = open().prepare("SELECT * FROM member_otps WHERE phone = ?").get(phone) as Row | undefined;
    return r
      ? { phone: String(r.phone), codeHash: String(r.code_hash), expiresAt: String(r.expires_at), attempts: Number(r.attempts) }
      : null;
  },

  async bumpOtpAttempts(phone) {
    open().prepare("UPDATE member_otps SET attempts = attempts + 1 WHERE phone = ?").run(phone);
  },

  async deleteOtp(phone) {
    open().prepare("DELETE FROM member_otps WHERE phone = ?").run(phone);
  },

  async createPayment(input) {
    const createdAt = new Date().toISOString();
    open()
      .prepare(
        "INSERT INTO payments (order_id, submission_id, purpose, amount, currency, status, created_at) VALUES (?, ?, ?, ?, ?, 'created', ?)",
      )
      .run(input.orderId, input.submissionId, input.purpose, input.amount, input.currency, createdAt);
    return { ...input, status: "created", paymentId: null, method: null, paidAt: null, createdAt };
  },

  async getPayment(orderId) {
    const r = open().prepare("SELECT * FROM payments WHERE order_id = ?").get(orderId) as Row | undefined;
    return r ? toPayment(r) : null;
  },

  async listPayments(submissionId) {
    const rows = open()
      .prepare("SELECT * FROM payments WHERE submission_id = ? ORDER BY created_at DESC")
      .all(submissionId) as Row[];
    return rows.map(toPayment);
  },

  async markPaymentPaid(orderId, paymentId, method) {
    const res = open()
      .prepare("UPDATE payments SET status = 'paid', payment_id = ?, method = ?, paid_at = ? WHERE order_id = ? AND status = 'created'")
      .run(paymentId, method, new Date().toISOString(), orderId);
    return Number(res.changes) > 0;
  },

  async listGalleryItems() {
    const rows = open().prepare("SELECT * FROM gallery_items ORDER BY created_at DESC").all() as Row[];
    return rows.map(toGalleryItem);
  },

  async getGalleryItem(id) {
    const r = open().prepare("SELECT * FROM gallery_items WHERE id = ?").get(id) as Row | undefined;
    return r ? toGalleryItem(r) : null;
  },

  async createGalleryItem(input) {
    const item: GalleryItem = { ...input, id: randomUUID(), createdAt: new Date().toISOString() };
    open()
      .prepare(
        "INSERT INTO gallery_items (id, event_slug, kind, src, thumb, caption, tenure, width, height, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(
        item.id,
        item.eventSlug,
        item.kind,
        item.src,
        item.thumb,
        item.caption,
        item.tenure,
        item.width,
        item.height,
        item.createdBy,
        item.createdAt,
      );
    return item;
  },

  async deleteGalleryItem(id) {
    open().prepare("DELETE FROM gallery_items WHERE id = ?").run(id);
  },

  async setGalleryTenure(id, tenure) {
    open().prepare("UPDATE gallery_items SET tenure = ? WHERE id = ?").run(tenure, id);
  },

  async putGalleryFile(relPath, data) {
    const file = localGalleryFile(relPath);
    if (!file) throw new Error("Invalid gallery path");
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, data);
  },

  async removeGalleryFiles(paths) {
    for (const p of paths) {
      const file = localGalleryFile(p);
      if (file) await rm(file, { force: true });
    }
  },

  galleryFileUrl(relPath) {
    return `/media/gallery/${relPath}`;
  },
};

const toMembership = (r: Row): MembershipRecord => ({
  submissionId: String(r.submission_id),
  stage: r.stage as MembershipStage,
  memberNumber: r.member_number ? String(r.member_number) : null,
  chapter: r.chapter ? String(r.chapter) : null,
  validUntil: r.valid_until ? String(r.valid_until) : null,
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
