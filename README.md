# Nadaloka Musik

Toko gitar dan bass dengan studio rakit 3D. Next.js (App Router), GSAP (ScrollTrigger, SplitText), three.js lewat React Three Fiber, zustand.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm run start
```

## Peta halaman

| Rute | Isi |
| --- | --- |
| `/` | Hero 3D, tur gulir terpaku (badan, leher, pickup, senar), pilih alat, ajakan rakit |
| `/instruments/guitar`, `/instruments/bass` | Daftar produk, filter merek, warna yang bisa diklik per kartu, kartu "Rakit sendiri" |
| `/instruments/[category]/[slug]` | Viewer 3D yang bisa diputar, pilihan warna, spesifikasi, tur gulir, model lain |
| `/build` | Studio rakit: bentuk, warna, leher, pickup, hardware, senar, stiker |
| `/cart` | Keranjang (disimpan di localStorage, checkout belum ada) |

## Struktur

- `src/lib/catalog.ts` — katalog contoh, daftar finish, opsi rakit, dan perhitungan harga. Ganti data di sini.
- `src/components/guitar/Guitar.tsx` — gitar prosedural (badan, leher, fret, pickup, senar, stiker) dari satu objek `GuitarConfig`.
- `src/components/guitar/Scene.tsx` — satu kanvas WebGL bersama untuk banyak kartu (`View`) dan lampu studio.
- `src/components/guitar/Viewer.tsx` — kanvas interaktif dengan OrbitControls dan kamera GSAP.
- `src/components/Tour.tsx` — bagian terpaku yang menggerakkan kamera mengikuti gulir.
- `src/store/builder.ts` dan `src/store/cart.ts` — state studio dan keranjang.

Desain studio bisa dibagikan lewat tautan (`/build?d=...`). Animasi memakai `prefers-reduced-motion`: bila aktif, tur menjadi daftar statis dan entrance dilewati.
