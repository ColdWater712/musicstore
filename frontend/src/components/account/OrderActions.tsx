"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { api, reloadTo, type Order } from "@/lib/orders";

export function OrderActions({ order }: { order: Order }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const canPay = order.status === "menunggu_pembayaran";
  if (!canPay && order.status !== "diproses") return null;

  const run = async (action: "pay" | "cancel") => {
    setBusy(true);
    setError("");
    const result = await api(`/orders/${order.id}/${action}`, {});
    setBusy(false);
    setConfirming(false);
    if (!result.ok && result.status === 401) {
      reloadTo(`/masuk?next=/pesanan/${order.id}`);
      return;
    }
    if (!result.ok) setError(result.error);
    startTransition(() => router.refresh());
  };
  const off = busy || pending;

  return (
    <div className="order__actions">
      {confirming ? (
        <>
          <p>Batalkan pesanan ini? Pesanan yang dibatalkan tidak bisa diaktifkan lagi.</p>
          <button type="button" className="btn btn--solid" disabled={off} onClick={() => run("cancel")}>
            Ya, batalkan
          </button>
          <button type="button" className="btn btn--ghost" disabled={off} onClick={() => setConfirming(false)}>
            Tidak jadi
          </button>
        </>
      ) : (
        <>
          {canPay && (
            <button type="button" className="btn btn--solid" disabled={off} onClick={() => run("pay")}>
              Tandai sudah dibayar (simulasi)
            </button>
          )}
          <button type="button" className="btn btn--ghost" disabled={off} onClick={() => setConfirming(true)}>
            Batalkan pesanan
          </button>
        </>
      )}
      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
