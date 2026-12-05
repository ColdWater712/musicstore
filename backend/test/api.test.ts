import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { createApp } from "../src/app.ts";
import { PRODUCTS } from "../src/data/products.ts";
import { openDb } from "../src/db.ts";

const db = openDb(":memory:");
const server = createApp(db);
let base = "";

before(async () => {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => server.close());

async function call(path: string, body?: unknown, cookie = "", headers: Record<string, string> = {}) {
  const res = await fetch(base + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { "content-type": "application/json", cookie, ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  const set = res.headers.get("set-cookie") ?? "";
  return { status: res.status, data: (await res.json()) as any, set, cookie: set.split(";")[0] };
}

// kata sandi acak: tidak ada kredensial yang disimpan di repo
const password = randomBytes(12).toString("hex");
const account = (email: string) => ({ name: "Penguji", email, password });
const product = PRODUCTS[0];
const items = [{ slug: product.slug, finish: product.finishes[0], qty: 2 }];
const shipping = { name: "Penguji", phone: "0000 0000 00", address: "Jalan Contoh, RT 1 RW 2", city: "Bandung" };
const order = { items, shipping, payment: "transfer", total: product.price * 2 };

test("katalog tetap terbuka tanpa akun", async () => {
  assert.equal((await call("/api/products")).status, 200);
});

test("transaksi ditolak tanpa masuk", async () => {
  assert.equal((await call("/api/orders")).status, 401);
  assert.equal((await call("/api/orders", order)).status, 401);
  assert.equal((await call("/api/quote", { items })).status, 401);
});

test("daftar, masuk, dan keluar", async () => {
  const made = await call("/api/auth/register", account("A@Contoh.test"));
  assert.equal(made.status, 201);
  assert.match(made.set, /HttpOnly; SameSite=Lax/);
  assert.equal(made.data.user.email, "a@contoh.test");
  assert.equal((await call("/api/auth/register", account("a@contoh.test"))).status, 409);
  assert.equal((await call("/api/auth/register", { ...account("b@contoh.test"), password: "pendek" })).status, 400);

  const stored = db.prepare("SELECT password FROM users").get() as { password: string };
  assert.ok(!stored.password.includes(password));

  const wrong = await call("/api/auth/login", { email: "a@contoh.test", password: `${password}x` });
  const unknown = await call("/api/auth/login", { email: "z@contoh.test", password });
  assert.equal(wrong.status, 401);
  assert.deepEqual(wrong.data, unknown.data);

  const login = await call("/api/auth/login", { email: "a@contoh.test", password });
  assert.equal((await call("/api/auth/me", undefined, login.cookie)).data.user.name, "Penguji");
  await call("/api/auth/logout", {}, login.cookie);
  assert.equal((await call("/api/auth/me", undefined, login.cookie)).data.user, null);
});

test("pesanan: dibuat, dibayar, dan hanya terlihat oleh pemiliknya", async () => {
  const a = await call("/api/auth/register", account("c@contoh.test"));
  const b = await call("/api/auth/register", account("d@contoh.test"));

  assert.equal((await call("/api/orders", { ...order, total: 1 }, a.cookie)).status, 409);
  assert.equal((await call("/api/orders", { ...order, shipping: {} }, a.cookie)).status, 400);
  assert.equal((await call("/api/orders", { ...order, payment: "gratis" }, a.cookie)).status, 400);

  const made = await call("/api/orders", order, a.cookie);
  assert.equal(made.status, 201);
  assert.equal(made.data.order.status, "menunggu_pembayaran");
  const { id } = made.data.order;

  assert.equal((await call(`/api/orders/${id}`, undefined, b.cookie)).status, 404);
  assert.equal((await call(`/api/orders/${id}/cancel`, {}, b.cookie)).status, 404);
  assert.equal((await call("/api/orders", undefined, b.cookie)).data.orders.length, 0);

  assert.equal((await call(`/api/orders/${id}/pay`, {}, a.cookie)).data.order.status, "dibayar");
  assert.equal((await call(`/api/orders/${id}/cancel`, {}, a.cookie)).status, 409);
  assert.equal((await call("/api/orders", undefined, a.cookie)).data.orders.length, 1);
});

test("permintaan dari situs lain, bukan JSON, atau terlalu besar ditolak", async () => {
  const login = { email: "x@contoh.test", password };
  assert.equal((await call("/api/auth/login", login, "", { "sec-fetch-site": "cross-site" })).status, 403);
  assert.equal((await call("/api/auth/login", login, "", { origin: "https://jahat.example" })).status, 403);
  assert.equal((await call("/api/auth/login", login, "", { "content-type": "text/plain" })).status, 403);
  assert.equal((await call("/api/auth/login", "{rusak")).status, 400);
  assert.equal((await call("/api/auth/login", { pad: "x".repeat(70_000) })).status, 413);
});

test("percobaan masuk dibatasi", async () => {
  const guess = { email: "tebak@contoh.test", password };
  for (let i = 0; i < 5; i++) assert.equal((await call("/api/auth/login", guess)).status, 401);
  assert.equal((await call("/api/auth/login", guess)).status, 429);
});
