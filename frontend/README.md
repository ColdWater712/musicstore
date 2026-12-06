# Frontend

Next.js (App Router), GSAP (ScrollTrigger, SplitText), three.js lewat React Three Fiber, zustand.

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build && npm run start
```

Data produk diambil dari [backend](../backend/README.md). Alamatnya diatur lewat `API_URL` (bawaan `http://127.0.0.1:4000`).

## Peta halaman

| Rute | Isi |
| --- | --- |
| `/` | Korsel 3D gitar dan bass (`components/home/HeroStage.tsx`): geser di samping untuk ganti, geser gitar tengah untuk memutar, panah, deretan model, warna, putar otomatis, studio, dan keranjang; close-up saat digulir. Judulnya (`components/home/Pitch.tsx`) mengikuti gitar terpilih. Lalu tur gulir terpaku, pilih alat, ajakan rakit |
| `/instruments/guitar`, `/instruments/bass` | Daftar produk, filter merek, warna yang bisa diklik per kartu, kartu "Rakit sendiri" |
| `/instruments/ukulele`, `/keyboard`, `/drum` | Daftar alat dengan model 3D, warna, dan tombol keranjang |
| `/instruments/[category]/[slug]` | Viewer 3D yang bisa diputar, pilihan warna, spesifikasi, tur gulir, model lain |
| `/build` | Studio rakit: bentuk, warna, leher, pickup, hardware, senar, stiker |
| `/cart` | Keranjang (disimpan di localStorage) |
| `/masuk`, `/daftar` | Masuk dan buat akun |
| `/checkout` | Alamat, cara pembayaran (simulasi), ringkasan harga dari server. Wajib masuk |
| `/pesanan`, `/pesanan/[id]` | Riwayat dan rincian pesanan, tandai dibayar atau batalkan, keluar. Wajib masuk |

Browser memanggil `/api/*` di alamat yang sama; `next.config.ts` meneruskannya ke backend (`API_URL` dibaca saat build). Server Component yang butuh sesi memakai `src/lib/session.ts`.

## Struktur

- `src/app/` — rute.
- `src/components/instruments/` — model 3D ukulele, keyboard, dan drum.
- `src/lib/api.ts` — pengambilan data dari backend.
- `src/lib/catalog.ts` — daftar finish, opsi rakit, dan perhitungan harga.
- `src/components/guitar/Guitar.tsx` — gitar prosedural (badan, leher, fret, pickup, senar, stiker) dari satu objek `GuitarConfig`.
- `src/components/guitar/Scene.tsx` — satu kanvas WebGL bersama untuk banyak kartu (`View`) dan lampu studio.
- `src/components/guitar/Viewer.tsx` — kanvas interaktif dengan OrbitControls dan kamera GSAP.
- `src/components/Tour.tsx` — bagian terpaku yang menggerakkan kamera mengikuti gulir.
- `src/store/builder.ts` dan `src/store/cart.ts` — state studio dan keranjang.

Desain studio bisa dibagikan lewat tautan (`/build?d=...`). Animasi aktif secara bawaan, walau setelan sistem mengurangi gerak. Pengunjung bisa mematikannya lewat tombol di footer (`src/lib/motion.ts`): tur menjadi daftar statis, close-up berganti langsung, dan entrance dilewati.

Semua instrumen 3D bisa diputar 360 derajat dengan menggesernya mendatar (`src/components/guitar/useDragSpin.ts`; viewer produk dan studio memakai OrbitControls).

Tampilan: ruang pamer hitam putih (token di `src/app/globals.css`); bidang berwarna hanya di belakang alat musik, mengikuti finish-nya (`src/lib/stage.ts`). Font: Instrument Sans lewat `next/font/google`, diunduh saat build.

## Gerak

- GSAP (ScrollTrigger, SplitText) untuk adegan yang mengikuti gulir.
- Motion (`motion/react`) untuk perubahan antarmuka: tab, harga, kartu, tombol.
- Lenis untuk gulir halus (`src/components/SmoothScroll.tsx`).

Tombol "Matikan animasi" di footer mematikan ketiganya.
