# Backend

API katalog, akun, dan pesanan Nadaloka. Node.js menjalankan TypeScript langsung, tanpa langkah build. Data akun dan pesanan disimpan di SQLite bawaan Node (`node:sqlite`).

```bash
npm install
npm run dev        # muat ulang otomatis
npm start
npm run typecheck
npm test
```

| Variabel | Bawaan |
| --- | --- |
| `PORT` | `4000` |
| `HOST` | `127.0.0.1` |
| `DB_PATH` | `data/nadaloka.db` (tidak ikut git) |
| `NODE_ENV` | isi `production` agar cookie sesi hanya dikirim lewat HTTPS |

## API

| Metode | Rute | Isi |
| --- | --- | --- |
| GET | `/api/health` | Cek server hidup |
| GET | `/api/products` | Semua produk, atau `?kind=guitar` / `?kind=bass` |
| GET | `/api/products/:slug` | Satu produk, 404 bila tidak ada |
| GET | `/api/instruments` | Ukulele, keyboard, drum; bisa `?kind=` |
| POST | `/api/auth/register` | `{name, email, password}`, langsung masuk |
| POST | `/api/auth/login` | `{email, password}` |
| POST | `/api/auth/logout` | Hapus sesi |
| GET | `/api/auth/me` | `{user}` atau `{user: null}` |

Rute transaksi, semuanya wajib masuk (401 bila tidak):

| Metode | Rute | Isi |
| --- | --- | --- |
| POST | `/api/quote` | `{items}`, balasannya baris dan total menurut server |
| GET, POST | `/api/orders` | Daftar pesanan sendiri; buat pesanan `{items, shipping, payment, total}` |
| GET | `/api/orders/:id` | Satu pesanan milik sendiri |
| POST | `/api/orders/:id/pay` | Tandai dibayar (simulasi) |
| POST | `/api/orders/:id/cancel` | Batalkan |

`items` berisi `{slug, finish, qty}` untuk barang katalog atau `{cfg, qty}` untuk gitar rakitan.

## Keamanan

- Harga selalu dihitung server; harga dari browser tidak dipakai. `total` hanya dipakai untuk memastikan pembeli melihat angka yang sama.
- Kata sandi di-hash dengan scrypt dan salt acak.
- Sesi 7 hari: cookie `HttpOnly`, `SameSite=Lax`; yang disimpan di database hanya hash token.
- Perubahan data harus berupa JSON dari situs sendiri (penangkal CSRF).
- Setelah 5 kali gagal, masuk untuk email itu ditahan 15 menit (dicatat di memori).
- Badan permintaan paling besar 64 KB.

Belum ada: pembayaran sungguhan, ongkos kirim, stok, verifikasi email, lupa kata sandi, batas pendaftaran, dan halaman admin.

## Struktur

- `src/server.ts` — menjalankan server; `src/app.ts` — server HTTP.
- `src/routes.ts` — rute API.
- `src/auth.ts` — akun dan sesi.
- `src/orders.ts` — pesanan; `src/pricing.ts` — perhitungan harga.
- `src/db.ts` — skema SQLite.
- `src/data/products.ts`, `src/data/instruments.ts` — data contoh.
- `src/data/custom.ts` — harga opsi rakit. Samakan dengan `frontend/src/lib/catalog.ts` (`test/pricing.test.ts` membandingkannya).
- `src/types.ts` — bentuk data. Samakan dengan `Product` di `frontend/src/lib/catalog.ts`.
- `test/` — tes `node:test`.
