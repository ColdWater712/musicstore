/** Bentuk permintaan dan balasan yang dipakai rute, lepas dari node:http. */
export type Req = {
  method: string;
  url: URL;
  headers: Record<string, string | string[] | undefined>;
  body: unknown;
};

export type Reply = { status: number; body: unknown; headers?: Record<string, string> };

export const ok = (body: unknown, status = 200): Reply => ({ status, body });
export const fail = (status: number, error: string): Reply => ({ status, body: { error } });

export const header = (req: Req, name: string) => {
  const value = req.headers[name];
  return Array.isArray(value) ? value[0] : value;
};

export const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Teks dari input: dipangkas, null bila bukan teks atau panjangnya di luar batas. */
export function text(v: unknown, min: number, max: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t.length >= min && t.length <= max ? t : null;
}
