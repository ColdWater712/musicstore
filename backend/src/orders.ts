import { randomBytes } from "node:crypto";
import type { User } from "./auth.ts";
import type { Db } from "./db.ts";
import { fail, isRecord, ok, text, type Reply, type Req } from "./http.ts";
import { quote, type Line } from "./pricing.ts";

export type Payment = "transfer" | "cod";
export type Status = "menunggu_pembayaran" | "dibayar" | "diproses" | "dibatalkan";
export type Shipping = { name: string; phone: string; address: string; city: string; postal: string; note: string };

export type Order = {
  id: string;
  createdAt: number;
  status: Status;
  payment: Payment;
  shipping: Shipping;
  items: Line[];
  total: number;
};

type Row = {
  id: string;
  created_at: number;
  status: Status;
  payment: Payment;
  shipping: string;
  items: string;
  total: number;
};

const toOrder = (r: Row): Order => ({
  id: r.id,
  createdAt: r.created_at,
  status: r.status,
  payment: r.payment,
  shipping: JSON.parse(r.shipping),
  items: JSON.parse(r.items),
  total: r.total,
});

function parseShipping(v: unknown): Shipping | string {
  const s = isRecord(v) ? v : {};
  const name = text(s.name, 1, 100);
  const phone = text(s.phone, 8, 20);
  const address = text(s.address, 10, 300);
  const city = text(s.city, 2, 80);
  const postal = text(s.postal ?? "", 0, 10);
  const note = text(s.note ?? "", 0, 200);
  if (!name) return "Nama penerima wajib diisi";
  if (!phone || !/^\+?[0-9 ()-]+$/.test(phone)) return "Nomor telepon tidak valid";
  if (!address) return "Alamat harus 10 sampai 300 karakter";
  if (!city) return "Kota wajib diisi";
  if (postal === null) return "Kode pos paling panjang 10 karakter";
  if (note === null) return "Catatan paling panjang 200 karakter";
  return { name, phone, address, city, postal, note };
}

export function createOrders(db: Db) {
  // pesanan orang lain diperlakukan sama dengan pesanan yang tidak ada
  const find = (user: User, id: string) => {
    const row = db.prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?").get(id, user.id) as Row | undefined;
    return row ? toOrder(row) : null;
  };

  const move = (user: User, id: string, from: Status[], to: Status, refusal: string): Reply => {
    const order = find(user, id);
    if (!order) return fail(404, "Pesanan tidak ditemukan");
    if (!from.includes(order.status)) return fail(409, refusal);
    db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(to, id);
    return ok({ order: { ...order, status: to } });
  };

  return {
    create(user: User, req: Req): Reply {
      const body = isRecord(req.body) ? req.body : {};
      const priced = quote(body.items);
      if ("error" in priced) return fail(400, priced.error);
      const shipping = parseShipping(body.shipping);
      if (typeof shipping === "string") return fail(400, shipping);
      const payment = body.payment;
      if (payment !== "transfer" && payment !== "cod") return fail(400, "Pilih cara pembayaran");
      // harga yang dilihat pembeli harus sama dengan harga sekarang
      if (body.total !== priced.total) return fail(409, "Harga berubah. Periksa lagi ringkasan pesanan.");

      const order: Order = {
        id: `ND-${randomBytes(5).toString("hex").toUpperCase()}`,
        createdAt: Date.now(),
        status: payment === "transfer" ? "menunggu_pembayaran" : "diproses",
        payment,
        shipping,
        items: priced.lines,
        total: priced.total,
      };
      db.prepare(
        `INSERT INTO orders (id, user_id, created_at, status, payment, shipping, items, total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        order.id,
        user.id,
        order.createdAt,
        order.status,
        order.payment,
        JSON.stringify(order.shipping),
        JSON.stringify(order.items),
        order.total,
      );
      return ok({ order }, 201);
    },

    list(user: User): Reply {
      const rows = db
        .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC")
        .all(user.id) as Row[];
      return ok({ orders: rows.map(toOrder) });
    },

    get(user: User, id: string): Reply {
      const order = find(user, id);
      return order ? ok({ order }) : fail(404, "Pesanan tidak ditemukan");
    },

    pay: (user: User, id: string) =>
      move(user, id, ["menunggu_pembayaran"], "dibayar", "Pesanan ini tidak sedang menunggu pembayaran"),

    cancel: (user: User, id: string) =>
      move(user, id, ["menunggu_pembayaran", "diproses"], "dibatalkan", "Pesanan ini tidak bisa dibatalkan"),
  };
}
