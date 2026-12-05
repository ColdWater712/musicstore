import assert from "node:assert/strict";
import { test } from "node:test";
// Sumber harga yang tampil di browser; backend harus menghasilkan angka yang sama.
import * as web from "../../frontend/src/lib/catalog.ts";
import * as server from "../src/data/custom.ts";
import { configPrice, parseConfig, quote } from "../src/pricing.ts";

test("setiap pilihan studio dihargai sama di server dan browser", () => {
  for (const kind of ["guitar", "bass"] as const) {
    const base = { ...web.DEFAULT_CONFIG, kind, pickups: web.PICKUP_OPTIONS[kind][0].id };
    const choices: Record<string, { id: string }[]> = {
      body: web.BODY_OPTIONS,
      finish: web.FINISHES,
      gloss: web.GLOSS_OPTIONS,
      neck: web.NECK_OPTIONS,
      fretboard: web.FRETBOARD_OPTIONS,
      pickups: web.PICKUP_OPTIONS[kind],
      cover: web.COVER_OPTIONS,
      guard: web.GUARD_OPTIONS,
      hardware: web.HARDWARE_OPTIONS,
      strings: web.STRING_OPTIONS,
      gauge: web.GAUGE_OPTIONS,
    };
    for (const body of web.BODY_OPTIONS) {
      for (const [key, options] of Object.entries(choices)) {
        for (const option of options) {
          const cfg = { ...base, body: body.id, [key]: option.id } as web.GuitarConfig;
          const parsed = parseConfig(cfg);
          assert.ok(parsed, `${kind} ${key}=${option.id} ditolak server`);
          assert.equal(configPrice(parsed), web.totalPrice(cfg), `${kind} ${body.id} ${key}=${option.id}`);
        }
      }
    }
  }
});

test("stiker dan nama warna sama", () => {
  assert.equal(server.STICKER_PRICE, web.STICKER_PRICE);
  assert.equal(server.MAX_STICKERS, web.MAX_STICKERS);
  assert.deepEqual(server.STICKER_SHAPES, web.STICKER_SHAPES.map((s) => s.id));
  for (const f of web.FINISHES) assert.equal(server.FINISHES[f.id].name, f.name);
});

test("harga dari browser diabaikan", () => {
  const cfg = { ...web.DEFAULT_CONFIG };
  const priced = quote([{ cfg, qty: 2, price: 1 }]);
  assert.ok(!("error" in priced));
  assert.equal(priced.total, web.totalPrice(cfg) * 2);
});

test("barang, jumlah, dan konfigurasi tidak wajar ditolak", () => {
  const cfg = web.DEFAULT_CONFIG;
  for (const qty of [0, -1, 1.5, 100, "2"]) assert.ok("error" in quote([{ cfg, qty }]));
  assert.ok("error" in quote([]));
  assert.ok("error" in quote([{ slug: "tidak-ada", finish: "madu", qty: 1 }]));
  assert.ok("error" in quote([{ cfg: { ...cfg, body: "toString" }, qty: 1 }]));
  assert.ok("error" in quote([{ cfg: { ...cfg, kind: "bass" }, qty: 1 }]), "pickup gitar pada bass");
});
