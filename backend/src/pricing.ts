import * as C from "./data/custom.ts";
import { INSTRUMENTS } from "./data/instruments.ts";
import { PRODUCTS } from "./data/products.ts";
import { isRecord } from "./http.ts";
import type { BodyId, Kind } from "./types.ts";

export const MAX_LINES = 50;
export const MAX_QTY = 99;

export type Sticker = {
  uid: string;
  shape: string;
  color: string;
  text: string;
  x: number;
  y: number;
  scale: number;
  rot: number;
};

export type GuitarConfig = {
  kind: Kind;
  body: BodyId;
  finish: string;
  gloss: string;
  neck: string;
  fretboard: string;
  pickups: string;
  cover: string;
  guard: string;
  hardware: string;
  strings: string;
  gauge: string;
  stickers: Sticker[];
};

export type Line = { title: string; sub: string; price: number; qty: number; cfg?: GuitarConfig };
export type Quote = { lines: Line[]; total: number };

// Object.hasOwn agar id seperti "toString" tidak dianggap pilihan yang sah
const own = (table: object, key: unknown): key is string => typeof key === "string" && Object.hasOwn(table, key);

function sticker(v: unknown): Sticker | null {
  if (!isRecord(v)) return null;
  const { uid, shape, color, text, x, y, scale, rot } = v;
  const num = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && Math.abs(n) <= 1000;
  if (typeof uid !== "string" || uid.length > 40) return null;
  if (typeof shape !== "string" || !C.STICKER_SHAPES.includes(shape)) return null;
  if (typeof color !== "string" || !/^#[0-9a-f]{6}$/i.test(color)) return null;
  if (typeof text !== "string" || text.length > 14) return null;
  if (!num(x) || !num(y) || !num(scale) || !num(rot)) return null;
  return { uid, shape, color, text, x, y, scale, rot };
}

/** Konfigurasi bersih (hanya kolom yang dikenal), atau null bila ada pilihan yang tidak ada. */
export function parseConfig(v: unknown): GuitarConfig | null {
  if (!isRecord(v)) return null;
  const { kind, body, finish, gloss, neck, fretboard, pickups, cover, guard, hardware, strings, gauge } = v;
  if (kind !== "guitar" && kind !== "bass") return null;
  if (!own(C.BODIES, body) || !own(C.FINISHES, finish) || !own(C.NECKS, neck)) return null;
  if (!own(C.FRETBOARDS, fretboard) || !own(C.PICKUPS[kind], pickups) || !own(C.COVERS, cover)) return null;
  if (!own(C.GUARDS, guard) || !own(C.HARDWARE, hardware) || !own(C.STRINGS, strings)) return null;
  if (typeof gloss !== "string" || !C.GLOSSES.includes(gloss)) return null;
  if (typeof gauge !== "string" || !C.GAUGES.includes(gauge)) return null;
  if (!Array.isArray(v.stickers) || v.stickers.length > C.MAX_STICKERS) return null;
  const stickers = v.stickers.map(sticker);
  if (stickers.includes(null)) return null;
  return {
    kind,
    body: body as BodyId,
    finish,
    gloss,
    neck,
    fretboard,
    pickups,
    cover,
    guard,
    hardware,
    strings,
    gauge,
    stickers: stickers as Sticker[],
  };
}

export function configPrice(cfg: GuitarConfig) {
  return (
    C.BASE_PRICE[cfg.kind] +
    C.BODIES[cfg.body].price +
    C.FINISHES[cfg.finish].price +
    C.NECKS[cfg.neck].price +
    C.FRETBOARDS[cfg.fretboard].price +
    C.PICKUPS[cfg.kind][cfg.pickups].price +
    C.COVERS[cfg.cover].price +
    C.HARDWARE[cfg.hardware].price +
    C.STRINGS[cfg.strings].price +
    // akustik tidak punya pickguard terpisah
    (cfg.body === "acoustic" ? 0 : C.GUARDS[cfg.guard].price) +
    cfg.stickers.length * C.STICKER_PRICE
  );
}

function line(item: unknown): Line | null {
  if (!isRecord(item)) return null;
  const qty = item.qty;
  if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return null;

  if (item.cfg !== undefined) {
    const cfg = parseConfig(item.cfg);
    if (!cfg) return null;
    return {
      title: `Rakitan ${cfg.kind === "bass" ? "bass" : "gitar"} ${C.BODIES[cfg.body].name}`,
      sub: `${C.FINISHES[cfg.finish].name}, ${cfg.stickers.length} stiker`,
      price: configPrice(cfg),
      qty,
      cfg,
    };
  }

  const product = [...PRODUCTS, ...INSTRUMENTS].find((p) => p.slug === item.slug);
  const finish = item.finish;
  if (!product || typeof finish !== "string" || !product.finishes.includes(finish)) return null;
  return {
    title: `${product.brand} ${product.name}`,
    sub: C.FINISHES[finish].name,
    price: product.price,
    qty,
  };
}

export function quote(items: unknown): Quote | { error: string } {
  if (!Array.isArray(items) || items.length === 0) return { error: "Keranjang kosong" };
  if (items.length > MAX_LINES) return { error: `Paling banyak ${MAX_LINES} baris per pesanan` };
  const lines: Line[] = [];
  for (const [i, item] of items.entries()) {
    const parsed = line(item);
    if (!parsed) return { error: `Barang ke-${i + 1} tidak bisa dipesan. Hapus lalu tambahkan lagi.` };
    lines.push(parsed);
  }
  return { lines, total: lines.reduce((s, l) => s + l.price * l.qty, 0) };
}
