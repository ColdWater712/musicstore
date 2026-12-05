import { createAuth, currentUser } from "./auth.ts";
import { INSTRUMENTS } from "./data/instruments.ts";
import { PRODUCTS } from "./data/products.ts";
import type { Db } from "./db.ts";
import { fail, header, isRecord, ok, type Reply, type Req } from "./http.ts";
import { createOrders } from "./orders.ts";
import { quote } from "./pricing.ts";

const notFound = fail(404, "Tidak ditemukan");
const notAllowed = fail(405, "Metode tidak didukung");

/**
 * Cegah permintaan titipan dari situs lain (CSRF): perubahan data harus berupa JSON
 * dan, bila datang dari browser, harus dari situs kita sendiri.
 */
function crossSite(req: Req) {
  if (!header(req, "content-type")?.startsWith("application/json")) return true;
  const site = header(req, "sec-fetch-site");
  if (site) return site !== "same-origin" && site !== "none";
  const origin = header(req, "origin");
  if (!origin) return false;
  const host = header(req, "x-forwarded-host") ?? header(req, "host");
  return URL.parse(origin)?.host !== host;
}

function catalog(url: URL, path: string): Reply {
  if (path === "/api/health") return ok({ ok: true });

  if (path === "/api/products") {
    const kind = url.searchParams.get("kind");
    if (kind === null) return ok(PRODUCTS);
    if (kind !== "guitar" && kind !== "bass") return fail(400, "kind harus guitar atau bass");
    return ok(PRODUCTS.filter((p) => p.kind === kind));
  }

  if (path === "/api/instruments") {
    const kind = url.searchParams.get("kind");
    if (kind === null) return ok(INSTRUMENTS);
    if (!["ukulele", "keyboard", "drum"].includes(kind)) {
      return fail(400, "kind harus ukulele, keyboard, atau drum");
    }
    return ok(INSTRUMENTS.filter((i) => i.kind === kind));
  }

  const slug = /^\/api\/products\/([a-z0-9-]+)$/.exec(path)?.[1];
  if (slug) {
    const product = PRODUCTS.find((p) => p.slug === slug);
    return product ? ok(product) : notFound;
  }

  return notFound;
}

export function createRouter(db: Db) {
  const auth = createAuth(db);
  const orders = createOrders(db);

  return async function route(req: Req): Promise<Reply> {
    const path = req.url.pathname.replace(/\/+$/, "");
    const read = req.method === "GET" || req.method === "HEAD";
    if (!read && req.method !== "POST") return notAllowed;
    if (!read && crossSite(req)) return fail(403, "Permintaan ditolak");

    if (path === "/api/auth/me") return read ? auth.me(req) : notAllowed;
    if (path === "/api/auth/register") return read ? notAllowed : auth.register(req);
    if (path === "/api/auth/login") return read ? notAllowed : auth.login(req);
    if (path === "/api/auth/logout") return read ? notAllowed : auth.logout(req);

    // Semua rute transaksi wajib masuk.
    const order = /^\/api\/orders(?:\/(ND-[0-9A-F]{10})(?:\/(pay|cancel))?)?$/.exec(path);
    if (order || path === "/api/quote") {
      const user = currentUser(db, req);
      if (!user) return fail(401, "Masuk dulu untuk bertransaksi");

      if (!order) {
        if (read) return notAllowed;
        const priced = quote(isRecord(req.body) ? req.body.items : null);
        return "error" in priced ? fail(400, priced.error) : ok(priced);
      }
      const [, id, action] = order;
      if (action) return read ? notAllowed : orders[action as "pay" | "cancel"](user, id);
      if (id) return read ? orders.get(user, id) : notAllowed;
      return read ? orders.list(user) : orders.create(user, req);
    }

    return read ? catalog(req.url, path) : notAllowed;
  };
}
