import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderActions } from "@/components/account/OrderActions";
import { Footer } from "@/components/Footer";
import { rupiah } from "@/lib/catalog";
import { orderDate, PAYMENT_LABEL, STATUS_LABEL } from "@/lib/orders";
import { getOrder, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Rincian pesanan" };

export default async function Page({ params }: PageProps<"/pesanan/[id]">) {
  const { id } = await params;
  await requireUser(`/pesanan/${id}`);
  const order = await getOrder(id);
  if (!order) notFound();
  const s = order.shipping;

  return (
    <>
      <main id="main" className="page">
        <div className="wrap">
          <Link href="/pesanan" className="page__back">
            Semua pesanan
          </Link>
          <h1>
            Pesanan <span className="page__id">{order.id}</span>
          </h1>
          <p className="page__lede">
            <span className="status" data-status={order.status} role="status">
              {STATUS_LABEL[order.status]}
            </span>{" "}
            Dibuat {orderDate(order.createdAt)}
          </p>

          <div className="page__grid">
            <div>
              <dl className="order__meta">
                <div>
                  <dt>Dikirim ke</dt>
                  <dd>
                    {s.name}, {s.phone}
                    <br />
                    {s.address}
                    <br />
                    {s.city} {s.postal}
                  </dd>
                </div>
                {s.note && (
                  <div>
                    <dt>Catatan</dt>
                    <dd>{s.note}</dd>
                  </div>
                )}
                <div>
                  <dt>Pembayaran</dt>
                  <dd>{PAYMENT_LABEL[order.payment]}</dd>
                </div>
              </dl>
              <OrderActions order={order} />
            </div>

            <aside className="summary" aria-labelledby="summary-h">
              <h2 id="summary-h">Barang</h2>
              <ul className="summary__list">
                {order.items.map((l, i) => (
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
                <strong>{rupiah(order.total)}</strong>
              </p>
              <p className="form__hint">Pembayaran di situs ini hanya simulasi.</p>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
