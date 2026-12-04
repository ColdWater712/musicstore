import type { Kind, Product } from "./catalog";
import type { Instrument, InstrumentKind } from "./instruments";

// Hanya dipanggil dari Server Component, jadi API_URL tidak ikut ke browser.
const API_URL = process.env.API_URL ?? "http://127.0.0.1:4000";

async function get(path: string) {
  return fetch(`${API_URL}${path}`, { cache: "no-store" });
}

export async function getProducts(kind?: Kind): Promise<Product[]> {
  const res = await get(kind ? `/api/products?kind=${kind}` : "/api/products");
  if (!res.ok) throw new Error(`Backend membalas ${res.status}`);
  return res.json();
}

export async function getProduct(slug: string): Promise<Product | null> {
  const res = await get(`/api/products/${encodeURIComponent(slug)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Backend membalas ${res.status}`);
  return res.json();
}

export async function getInstruments(kind?: InstrumentKind): Promise<Instrument[]> {
  const res = await get(kind ? `/api/instruments?kind=${kind}` : "/api/instruments");
  if (!res.ok) throw new Error(`Backend membalas ${res.status}`);
  return res.json();
}
