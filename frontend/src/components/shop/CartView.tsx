"use client";

import Link from "next/link";
import { useCart, useCartStore } from "@/store/cart";
import { rupiah } from "@/lib/catalog";
import { Footer } from "@/components/Footer";

export function CartView() {
  const { items, ready } = useCart();
  const { remove, setQty, clear } = useCartStore.getState();
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <>
      <main id="main" className="cart">
        <div className="wrap">
          <h1>Keranjang</h1>
          {ready && items.length === 0 ? (
            <div className="cart__empty">
              <p>Keranjangmu masih kosong.</p>
              <div className="cart__empty-actions">
                <Link href="/#alat" className="btn btn--solid">
                  Pilih alat
                </Link>
                <Link href="/build" className="btn btn--ghost">
                  Rakit sendiri
                </Link>
              </div>
            </div>
          ) : (
            <div className="cart__grid">
              <ul className="cart__list">
                {items.map((i) => (
                  <li key={i.id} className="cart__item">
                    <div>
                      <h2>{i.title}</h2>
                      <p>{i.sub}</p>
                      {i.custom && i.cfg && (
                        <Link
                          className="cart__edit"
                          href={`/build?d=${encodeURIComponent(
                            btoa(unescape(encodeURIComponent(JSON.stringify(i.cfg)))),
                          )}`}
                        >
                          Buka di studio
                        </Link>
                      )}
                    </div>
                    <div className="cart__qty" role="group" aria-label={`Jumlah ${i.title}`}>
                      <button type="button" aria-label="Kurangi" onClick={() => setQty(i.id, i.qty - 1)}>
                        -
                      </button>
                      <span>{i.qty}</span>
                      <button type="button" aria-label="Tambah" onClick={() => setQty(i.id, i.qty + 1)}>
                        +
                      </button>
                    </div>
                    <p className="cart__price">{rupiah(i.price * i.qty)}</p>
                    <button type="button" className="link-btn" onClick={() => remove(i.id)}>
                      Hapus
                    </button>
                  </li>
                ))}
              </ul>
              <aside className="cart__sum">
                <h2>Ringkasan</h2>
                <p className="cart__total">
                  <span>Total</span>
                  <strong>{rupiah(total)}</strong>
                </p>
                <Link href="/checkout" prefetch={false} className="btn btn--solid">
                  Lanjut ke checkout
                </Link>
                <p className="cart__note">Perlu akun untuk memesan. Pembayaran hanya simulasi.</p>
                <button type="button" className="link-btn" onClick={() => clear()}>
                  Kosongkan keranjang
                </button>
              </aside>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
