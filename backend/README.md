# Backend

API katalog Nadaloka. Node.js menjalankan TypeScript langsung, tanpa langkah build.

```bash
npm install
npm run dev        # muat ulang otomatis
npm start
npm run typecheck
```

| Variabel | Bawaan |
| --- | --- |
| `PORT` | `4000` |
| `HOST` | `127.0.0.1` |

## API

| Metode | Rute | Isi |
| --- | --- | --- |
| GET | `/api/health` | Cek server hidup |
| GET | `/api/products` | Semua produk, atau `?kind=guitar` / `?kind=bass` |
| GET | `/api/products/:slug` | Satu produk, 404 bila tidak ada |
| GET | `/api/instruments` | Ukulele, keyboard, drum; bisa `?kind=` |

## Struktur

- `src/server.ts` — server HTTP.
- `src/routes.ts` — rute API.
- `src/data/products.ts` — data gitar dan bass contoh.
- `src/data/instruments.ts` — data ukulele, keyboard, dan drum contoh.
- `src/types.ts` — bentuk data. Samakan dengan `Product` di `frontend/src/lib/catalog.ts`.
