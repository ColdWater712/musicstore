import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { Db } from "./db.ts";
import { fail, header, isRecord, ok, text, type Reply, type Req } from "./http.ts";

const derive = promisify(scrypt) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;

export const COOKIE = "nadaloka_session";
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_FAILS = 5;
const FAIL_WINDOW_MS = 15 * 60 * 1000;

export type User = { id: number; name: string; email: string };

async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, 64);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

async function verifyPassword(password: string, stored: string) {
  const [salt, key] = stored.split(":");
  const expected = Buffer.from(key, "hex");
  const actual = await derive(password, Buffer.from(salt, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

// Dipakai saat email tidak terdaftar, agar lama balasannya sama dengan sandi salah.
const DUMMY = hashPassword(randomBytes(16).toString("hex"));

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

function sessionToken(req: Req) {
  const cookies = header(req, "cookie") ?? "";
  return new RegExp(`(?:^|;\\s*)${COOKIE}=([A-Za-z0-9_-]+)`).exec(cookies)?.[1] ?? null;
}

function cookie(value: string, maxAge: number) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function startSession(db: Db, user: User, status: number): Reply {
  const token = randomBytes(32).toString("base64url");
  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(
    sha256(token),
    user.id,
    Date.now() + SESSION_MS,
  );
  return { status, body: { user }, headers: { "set-cookie": cookie(token, SESSION_MS / 1000) } };
}

export function currentUser(db: Db, req: Req): User | null {
  const token = sessionToken(req);
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .get(sha256(token), Date.now()) as User | undefined;
  return row ? { id: row.id, name: row.name, email: row.email } : null;
}

export function createAuth(db: Db) {
  // percobaan gagal per email; cukup di memori karena hanya satu proses
  const fails = new Map<string, { count: number; until: number }>();

  const normalizeEmail = (v: unknown) => {
    const email = text(v, 3, 254)?.toLowerCase();
    return email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
  };

  const password = (v: unknown) => (typeof v === "string" && v.length >= 8 && v.length <= 200 ? v : null);

  return {
    async register(req: Req): Promise<Reply> {
      const body = isRecord(req.body) ? req.body : {};
      const name = text(body.name, 1, 100);
      const email = normalizeEmail(body.email);
      const pass = password(body.password);
      if (!name) return fail(400, "Nama wajib diisi, paling panjang 100 karakter");
      if (!email) return fail(400, "Alamat email tidak valid");
      if (!pass) return fail(400, "Kata sandi harus 8 sampai 200 karakter");

      const hash = await hashPassword(pass);
      const result = db
        .prepare("INSERT OR IGNORE INTO users (name, email, password, created_at) VALUES (?, ?, ?, ?)")
        .run(name, email, hash, Date.now());
      if (!result.changes) return fail(409, "Email ini sudah terdaftar. Silakan masuk.");
      return startSession(db, { id: Number(result.lastInsertRowid), name, email }, 201);
    },

    async login(req: Req): Promise<Reply> {
      const body = isRecord(req.body) ? req.body : {};
      const email = normalizeEmail(body.email);
      const pass = password(body.password);
      const wrong = fail(401, "Email atau kata sandi salah");
      if (!email || !pass) return wrong;

      const now = Date.now();
      const previous = fails.get(email);
      const record = previous && previous.until > now ? previous : { count: 0, until: now + FAIL_WINDOW_MS };
      if (record.count >= MAX_FAILS) return fail(429, "Terlalu banyak percobaan. Coba lagi dalam 15 menit.");
      // dihitung sebelum hashing agar percobaan serentak tidak lolos dari batas
      fails.set(email, { count: record.count + 1, until: record.until });

      const row = db.prepare("SELECT id, name, email, password FROM users WHERE email = ?").get(email) as
        | (User & { password: string })
        | undefined;
      const match = await verifyPassword(pass, row?.password ?? (await DUMMY));
      if (!row || !match) return wrong;

      fails.delete(email);
      return startSession(db, { id: row.id, name: row.name, email: row.email }, 200);
    },

    logout(req: Req): Reply {
      const token = sessionToken(req);
      if (token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha256(token));
      return { status: 200, body: { ok: true }, headers: { "set-cookie": cookie("", 0) } };
    },

    me: (req: Req): Reply => ok({ user: currentUser(db, req) }),
  };
}
