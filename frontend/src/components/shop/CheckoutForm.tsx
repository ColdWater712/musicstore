"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { rupiah } from "@/lib/catalog";
import { api, PAYMENT_LABEL, reloadTo, toOrderItems, type Line, type Order, type Payment, type User } from "@/lib/orders";
import { useCart, useCartStore } from "@/store/cart";

type Quote = { lines: Line[]; total: number };

const PAYMENT_HINT: Record<Payment, string> = {
  transfer: "Pesanan menunggu pembayaran. Tidak ada uang yang benar-benar dikirim.",
  cod: "Bayar saat barang sampai. Pesanan langsung diproses.",
};

const toLogin = () => reloadTo("/masuk?next=/checkout");

export function CheckoutForm({ user }: { user: User }) {
  const router = useRouter();
  const { items, ready } = useCart();
  const key = JSON.stringify(toOrderItems(items));
  const [quote, setQuote] = useState<{ key: string; data?: Quote; error?: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);

  // harga di ringkasan datang dari server, bukan dari keranjang di browser
  useEffect(() => {
    if (key === "[]") return;
    let stale = false;
    api<Quote>("/quote", { items: JSON.parse(key) }).then((result) => {
      if (stale) return;
      if (result.ok) setQuote({ key, data: result.data });
      else if (result.status === 401) toLogin();
      else setQuote({ key, error: result.error });
    });
    return () => {
      stale = true;
    };
  }, [key, attempt]);

  const current = quote?.key === key ? quote : null;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!current?.data) return;
    const { payment, ...shipping } = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    const result = await api<{ order: Order }>("/orders", {
      items: JSON.parse(key),
      shipping,
      payment,
      total: current.data.total,
    });
    if (result.ok) {
      setDone(true);
      useCartStore.getState().clear();
      router.push(`/pesanan/${result.data.order.id}`);
      return;
    }
    if (result.status === 401) return toLogin();
    setBusy(false);
    setError(result.error);
    if (result.status === 409) setAttempt((n) => n + 1);
    requestAnimationFrame(() => errorRef.current?.focus());
  };

  return (
    <main id="main" className="page">
      <div className="wrap">
        <h1>Checkout</h1>
        {done ? (
          <p className="page__lede" role="status">
            Pesanan dibuat. Membuka rinciannya…
          </p>
        ) : ready && items.length === 0 ? (
          <>
            <p className="page__lede">Keranjangmu kosong, jadi belum ada yang bisa dipesan.</p>
            <Link href="/#alat" className="btn btn--solid">
              Pilih alat
            </Link>
          </>
        ) : (
          <form className="page__grid page__grid--top" method="post" onSubmit={submit}>
            <div className="form">
              <fieldset className="form__group">
                <legend>Alamat pengiriman</legend>
                <div className="form__field">
                  <label htmlFor="name">Nama penerima</label>
                  <input id="name" name="name" autoComplete="name" defaultValue={user.name} maxLength={100} required />
                </div>
                <div className="form__field">
                  <label htmlFor="phone">Nomor telepon</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    minLength={8}
                    maxLength={20}
                    pattern="\+?[0-9 \(\)\-]+"
                    required
                  />
                </div>
                <div className="form__field">
                  <label htmlFor="address">Alamat</label>
                  <textarea
                    id="address"
                    name="address"
                    autoComplete="street-address"
                    rows={3}
                    minLength={10}
                    maxLength={300}
                    required
                  />
                </div>
                <div className="form__row">
                  <div className="form__field">
                    <label htmlFor="city">Kota atau kabupaten</label>
                    <input id="city" name="city" autoComplete="address-level2" minLength={2} maxLength={80} required />
                  </div>
                  <div className="form__field">
                    <label htmlFor="postal">Kode pos (opsional)</label>
                    <input id="postal" name="postal" autoComplete="postal-code" inputMode="numeric" maxLength={10} />
                  </div>
                </div>
                <div className="form__field">
                  <label htmlFor="note">Catatan (opsional)</label>
                  <textarea id="note" name="note" rows={2} maxLength={200} />
                </div>
              </fieldset>

              <fieldset className="form__group">
                <legend>Cara pembayaran</legend>
                {(["transfer", "cod"] as const).map((p) => (
                  <label key={p} className="pay-option">
                    <input type="radio" name="payment" value={p} defaultChecked={p === "transfer"} />
                    <span>
                      <strong>{PAYMENT_LABEL[p]}</strong>
                      <span>{PAYMENT_HINT[p]}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
            </div>

            <aside className="summary" aria-labelledby="summary-h">
              <h2 id="summary-h">Ringkasan</h2>
              {current?.data ? (
                <>
                  <ul className="summary__list">
                    {current.data.lines.map((l, i) => (
                      <li key={i}>
                        <span>
                          {l.title}
                          <small>
                            {l.sub} · {l.qty} buah
                          </small>
                        </span>
                        <span>{rupiah(l.price * l.qty)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="summary__total">
                    <span>Total</span>
                    <strong>{rupiah(current.data.total)}</strong>
                  </p>
                  <p className="form__hint">Ongkos kirim belum dihitung. Pembayaran di situs ini hanya simulasi.</p>
                </>
              ) : current?.error ? (
                <>
                  <p className="form__error" role="alert">
                    {current.error}
                  </p>
                  <button type="button" className="btn btn--ghost" onClick={() => setAttempt((n) => n + 1)}>
                    Coba lagi
                  </button>
                </>
              ) : (
                <p className="form__hint" role="status">
                  Menghitung harga…
                </p>
              )}

              {error && (
                <p className="form__error" role="alert" tabIndex={-1} ref={errorRef}>
                  {error}
                </p>
              )}
              <button type="submit" className="btn btn--solid" disabled={!current?.data || busy}>
                {busy ? "Membuat pesanan…" : "Buat pesanan"}
              </button>
              <Link href="/cart" className="summary__back">
                Ubah keranjang
              </Link>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
}
