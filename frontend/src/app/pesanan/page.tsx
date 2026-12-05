import type { Metadata } from "next";
import Link from "next/link";
import { LogoutButton } from "@/components/account/LogoutButton";
import { Footer } from "@/components/Footer";
import { rupiah } from "@/lib/catalog";
import { orderDate, STATUS_LABEL } from "@/lib/orders";
import { getOrders, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Pesanan saya" };

export default async function Page() {
  const user = await requireUser("/pesanan");
  const orders = await getOrders();
  return (
    <>
      <main id="main" className="page">
        <div className="wrap">
          <h1>Pesanan saya</h1>
          <div className="account">
            <p>
              {user.name}
              <small>{user.email}</small>
            </p>
            <LogoutButton />
          </div>

          {orders.length === 0 ? (
            <>
              <p className="page__lede">Belum ada pesanan.</p>
              <Link href="/#alat" className="btn btn--solid">
                Pilih alat
              </Link>
            </>
          ) : (
            <ul className="orders">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/pesanan/${o.id}`}>
                    <span>
                      {o.items[0].title}
                      {o.items.length > 1 && ` dan ${o.items.length - 1} lainnya`}
                      <small>
                        {o.id} · {orderDate(o.createdAt)}
                      </small>
                    </span>
                    <span className="status" data-status={o.status}>
                      {STATUS_LABEL[o.status]}
                    </span>
                    <span className="orders__total">{rupiah(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
