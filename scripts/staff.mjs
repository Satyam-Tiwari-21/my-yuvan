/**
 * Create or update a staff account for the admin dashboard.
 *
 *   node scripts/staff.mjs add --email you@example.com --name "Your Name" --roles admin
 *   node scripts/staff.mjs add --email w@example.com --name "Welfare Lead" --roles welfare,general
 *
 * Roles: admin, membership, events, matchmaking, welfare, business, careers, partnerships, general
 * Password: pass --password, or set STAFF_PASSWORD, or one is generated and printed ONCE.
 *
 * Uses Supabase when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set (in .env.local
 * or the environment); otherwise the local stand-in database at .data/my-yuvan.db.
 */
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROLES = ["admin", "membership", "events", "matchmaking", "welfare", "business", "careers", "partnerships", "general"];

// Minimal .env.local loader (no dependency).
const envFile = path.join(ROOT, ".env.local");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

function args() {
  const [cmd, ...rest] = process.argv.slice(2);
  const opts = {};
  for (let i = 0; i < rest.length; i += 2) opts[rest[i].replace(/^--/, "")] = rest[i + 1];
  return { cmd, opts };
}

function hash(password) {
  const N = 16384, r = 8, p = 1;
  const salt = randomBytes(16);
  const h = scryptSync(password, salt, 64, { N, r, p });
  return `scrypt$${N}$${r}$${p}$${salt.toString("base64")}$${h.toString("base64")}`;
}

async function upsertSupabase(row) {
  const url = `${process.env.SUPABASE_URL}/rest/v1/staff?on_conflict=email`;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      apikey: key,
      // Newer Supabase secret keys (sb_secret_...) go only in "apikey"; legacy JWT keys also need Authorization.
      ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }),
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify({ email: row.email, name: row.name, password_hash: row.passwordHash, roles: row.roles, active: true }),
  });
  if (!res.ok) throw new Error(`Supabase error ${res.status}: ${await res.text()}`);
}

async function upsertLocal(row) {
  const { DatabaseSync } = await import("node:sqlite");
  mkdirSync(path.join(ROOT, ".data"), { recursive: true });
  const db = new DatabaseSync(path.join(ROOT, ".data", "my-yuvan.db"));
  db.exec(`CREATE TABLE IF NOT EXISTS staff (
    id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL,
    roles TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, last_login_at TEXT, created_at TEXT NOT NULL)`);
  db.prepare(
    `INSERT INTO staff (id, email, name, password_hash, roles, active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)
     ON CONFLICT(email) DO UPDATE SET name = excluded.name, password_hash = excluded.password_hash, roles = excluded.roles, active = 1`,
  ).run(randomUUID(), row.email, row.name, row.passwordHash, JSON.stringify(row.roles), new Date().toISOString());
  db.close();
}

const { cmd, opts } = args();
if (cmd !== "add" || !opts.email || !opts.name) {
  console.log('Usage: node scripts/staff.mjs add --email you@example.com --name "Your Name" --roles admin[,welfare,...]');
  process.exit(1);
}
const roles = String(opts.roles ?? "general").split(",").map((r) => r.trim()).filter(Boolean);
const bad = roles.filter((r) => !ROLES.includes(r));
if (bad.length) {
  console.error(`Unknown role(s): ${bad.join(", ")}. Valid: ${ROLES.join(", ")}`);
  process.exit(1);
}
const generated = !opts.password && !process.env.STAFF_PASSWORD;
// Generated passwords use only unambiguous letters and digits, so they are easy to copy and type.
const SAFE = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
const makePassword = () => Array.from(randomBytes(14), (b) => SAFE[b % SAFE.length]).join("");
const password = opts.password ?? process.env.STAFF_PASSWORD ?? makePassword();
if (password.length < 10) {
  console.error("Password must be at least 10 characters.");
  process.exit(1);
}
const row = { email: opts.email.trim().toLowerCase(), name: opts.name, roles, passwordHash: hash(password) };
const useSupabase = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
await (useSupabase ? upsertSupabase(row) : upsertLocal(row));
console.log(`✓ Staff account saved in ${useSupabase ? "Supabase" : "the local database"}: ${row.email} [${roles.join(", ")}]`);
if (generated) console.log(`  Temporary password (shown once, share it privately): ${password}`);
