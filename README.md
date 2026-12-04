# Nadaloka Musik

Toko gitar dan bass dengan studio rakit 3D.

```text
musicstore/
├── frontend/   Next.js (App Router), GSAP, React Three Fiber, zustand
└── backend/    API katalog (Node.js + TypeScript, tanpa framework)
```

## Menjalankan

Butuh Node.js 24 ke atas. Buka dua terminal.

Terminal 1, backend di http://127.0.0.1:4000:

```bash
cd backend
npm install
npm run dev
```

Terminal 2, frontend di http://localhost:3000:

```bash
cd frontend
npm install
npm run dev
```

Backend harus menyala saat halaman dibuka, karena data produk diambil darinya.

Penjelasan tiap bagian ada di [frontend/README.md](frontend/README.md) dan [backend/README.md](backend/README.md).
