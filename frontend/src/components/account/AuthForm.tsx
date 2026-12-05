"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useMounted } from "@/lib/mounted";
import { api, reloadTo } from "@/lib/orders";

export function AuthForm({ mode, next }: { mode: "masuk" | "daftar"; next: string }) {
  const register = mode === "daftar";
  const mounted = useMounted();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const errorRef = useRef<HTMLParagraphElement>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    const result = await api(register ? "/auth/register" : "/auth/login", data);
    if (result.ok) {
      reloadTo(next);
      return;
    }
    setBusy(false);
    setError(result.error);
    requestAnimationFrame(() => errorRef.current?.focus());
  };

  const other = `/${register ? "masuk" : "daftar"}?next=${encodeURIComponent(next)}`;

  return (
    <main id="main" className="page page--narrow">
      <div className="wrap">
        <h1>{register ? "Buat akun" : "Masuk"}</h1>
        <p className="page__lede">
          {next.startsWith("/checkout")
            ? "Pesanan hanya bisa dibuat dengan akun. Isi keranjangmu tetap tersimpan."
            : "Akun dipakai untuk memesan dan melihat riwayat pesanan."}
        </p>

        {/* method post: bila skrip belum jalan, kata sandi tidak masuk ke alamat halaman */}
        <form className="form" method="post" onSubmit={submit}>
          {register && (
            <div className="form__field">
              <label htmlFor="name">Nama</label>
              <input id="name" name="name" autoComplete="name" maxLength={100} required enterKeyHint="next" />
            </div>
          )}
          <div className="form__field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              spellCheck={false}
              maxLength={254}
              required
              enterKeyHint="next"
            />
          </div>
          <div className="form__field">
            <label htmlFor="password">Kata sandi</label>
            <div className="form__password">
              <input
                id="password"
                name="password"
                type={show ? "text" : "password"}
                autoComplete={register ? "new-password" : "current-password"}
                autoCapitalize="none"
                spellCheck={false}
                minLength={register ? 8 : undefined}
                maxLength={200}
                aria-describedby={register ? "password-hint" : undefined}
                required
                enterKeyHint="done"
              />
              <button type="button" aria-pressed={show} onClick={() => setShow(!show)}>
                Tampilkan<span className="sr-only"> kata sandi</span>
              </button>
            </div>
            {register && (
              <p id="password-hint" className="form__hint">
                Paling sedikit 8 karakter.
              </p>
            )}
          </div>

          {error && (
            <p className="form__error" role="alert" tabIndex={-1} ref={errorRef}>
              {error}
            </p>
          )}

          <button type="submit" className="btn btn--solid" disabled={!mounted || busy}>
            {busy ? "Memproses…" : register ? "Buat akun" : "Masuk"}
          </button>
        </form>

        <p className="page__alt">
          {register ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
          <Link href={other}>{register ? "Masuk" : "Buat akun"}</Link>
        </p>
      </div>
    </main>
  );
}
