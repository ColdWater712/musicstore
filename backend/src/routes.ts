import { INSTRUMENTS } from "./data/instruments.ts";
import { PRODUCTS } from "./data/products.ts";

export type Reply = { status: number; body: unknown };

const notFound: Reply = { status: 404, body: { error: "Tidak ditemukan" } };

export function route(method: string, url: URL): Reply {
  if (method !== "GET" && method !== "HEAD") {
    return { status: 405, body: { error: "Metode tidak didukung" } };
  }

  const path = url.pathname.replace(/\/+$/, "");

  if (path === "/api/health") return { status: 200, body: { ok: true } };

  if (path === "/api/products") {
    const kind = url.searchParams.get("kind");
    if (kind === null) return { status: 200, body: PRODUCTS };
    if (kind !== "guitar" && kind !== "bass") {
      return { status: 400, body: { error: "kind harus guitar atau bass" } };
    }
    return { status: 200, body: PRODUCTS.filter((p) => p.kind === kind) };
  }

  if (path === "/api/instruments") {
    const kind = url.searchParams.get("kind");
    if (kind === null) return { status: 200, body: INSTRUMENTS };
    if (!["ukulele", "keyboard", "drum"].includes(kind)) {
      return { status: 400, body: { error: "kind harus ukulele, keyboard, atau drum" } };
    }
    return { status: 200, body: INSTRUMENTS.filter((i) => i.kind === kind) };
  }

  const slug = /^\/api\/products\/([a-z0-9-]+)$/.exec(path)?.[1];
  if (slug) {
    const product = PRODUCTS.find((p) => p.slug === slug);
    return product ? { status: 200, body: product } : notFound;
  }

  return notFound;
}
