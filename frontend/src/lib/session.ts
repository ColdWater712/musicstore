// Hanya untuk Server Component: meneruskan cookie sesi ke backend.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Order, User } from "./orders";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:4000";

async function get(path: string) {
  const cookie = (await cookies()).toString();
  return fetch(`${API_URL}${path}`, { cache: "no-store", headers: { cookie } });
}

export async function getUser(): Promise<User | null> {
  const res = await get("/api/auth/me");
  if (!res.ok) throw new Error(`Backend membalas ${res.status}`);
  return (await res.json()).user;
}

/** Halaman transaksi memanggil ini: tanpa akun dialihkan ke halaman masuk. */
export async function requireUser(next: string): Promise<User> {
  return (await getUser()) ?? redirect(`/masuk?next=${encodeURIComponent(next)}`);
}

export async function getOrders(): Promise<Order[]> {
  const res = await get("/api/orders");
  if (!res.ok) throw new Error(`Backend membalas ${res.status}`);
  return (await res.json()).orders;
}

export async function getOrder(id: string): Promise<Order | null> {
  const res = await get(`/api/orders/${encodeURIComponent(id)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Backend membalas ${res.status}`);
  return (await res.json()).order;
}
