// Bentuk akun dan pesanan (samakan dengan backend/src/orders.ts) serta pemanggil API dari browser.
import type { GuitarConfig } from "./catalog";
import type { CartItem } from "@/store/cart";

export type User = { id: number; name: string; email: string };
export type Payment = "transfer" | "cod";
export type Status = "menunggu_pembayaran" | "dibayar" | "diproses" | "dibatalkan";
export type Line = { title: string; sub: string; price: number; qty: number; cfg?: GuitarConfig };

export type Order = {
  id: string;
  createdAt: number;
  status: Status;
  payment: Payment;
  shipping: { name: string; phone: string; address: string; city: string; postal: string; note: string };
  items: Line[];
  total: number;
};

export const STATUS_LABEL: Record<Status, string> = {
  menunggu_pembayaran: "Menunggu pembayaran",
  dibayar: "Sudah dibayar",
  diproses: "Diproses",
  dibatalkan: "Dibatalkan",
};

export const PAYMENT_LABEL: Record<Payment, string> = {
  transfer: "Transfer bank (simulasi)",
  cod: "Bayar di tempat",
};

export const orderDate = (ms: number) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(ms) +
  " WIB";

/** Yang dikirim ke server hanya pilihan barang, bukan harga. */
export const toOrderItems = (items: CartItem[]) =>
  items.map((i) => {
    if (i.custom && i.cfg) return { cfg: i.cfg, qty: i.qty };
    const [slug, finish] = i.id.split(":");
    return { slug, finish, qty: i.qty };
  });

/**
 * Pindah dengan muat ulang penuh. Dipakai saat sesi berubah (masuk, keluar, kedaluwarsa)
 * agar tidak ada halaman akun lama yang tersisa di cache router.
 */
export const reloadTo = (path: string) => window.location.assign(path);

/** Tujuan setelah masuk: hanya alamat di situs ini. */
export function safeNext(value: unknown, fallback = "/pesanan") {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;
  const url = new URL(value, "http://nadaloka.invalid");
  const target = url.pathname + url.search;
  // "//situs.lain" setelah normalisasi akan dianggap alamat luar oleh browser
  return url.host === "nadaloka.invalid" && !target.startsWith("//") ? target : fallback;
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

/** POST bila ada body, selain itu GET. */
export async function api<T>(path: string, body?: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`/api${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json();
    if (res.ok) return { ok: true, data };
    return { ok: false, status: res.status, error: data.error ?? "Terjadi kesalahan. Coba lagi." };
  } catch {
    return { ok: false, status: 0, error: "Server tidak bisa dihubungi. Periksa koneksi lalu coba lagi." };
  }
}
