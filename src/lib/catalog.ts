export type Kind = "guitar" | "bass";
export type BodyId = "contour" | "singlecut" | "offset" | "acoustic";
export type FinishType = "solid" | "metallic" | "burst" | "wood";
export type Gloss = "gloss" | "satin" | "matte";

export type Finish = {
  id: string;
  name: string;
  type: FinishType;
  color: string;
  color2?: string;
};

export const FINISHES: Finish[] = [
  { id: "arang", name: "Hitam Arang", type: "solid", color: "#17161a" },
  { id: "gading", name: "Putih Gading", type: "solid", color: "#e8dfc9" },
  { id: "delima", name: "Merah Delima", type: "solid", color: "#9a1d26" },
  { id: "pantai", name: "Biru Pantai", type: "solid", color: "#2f7893" },
  { id: "pinus", name: "Hijau Pinus", type: "solid", color: "#1e4b3b" },
  { id: "mustard", name: "Kuning Mustard", type: "solid", color: "#d7a02a" },
  { id: "mint", name: "Hijau Mint", type: "solid", color: "#8cc7ae" },
  { id: "bara", name: "Oranye Bara", type: "solid", color: "#dd5a2c" },
  { id: "kabut", name: "Perak Kabut", type: "metallic", color: "#a9aeb3" },
  { id: "lumut", name: "Hijau Lumut Metalik", type: "metallic", color: "#2f6a50" },
  { id: "madu", name: "Sunburst Madu", type: "burst", color: "#e8a53c", color2: "#3b1608" },
  { id: "cherry", name: "Cherry Burst", type: "burst", color: "#b5241f", color2: "#260606" },
  { id: "maple", name: "Maple Alami", type: "wood", color: "#d9b476" },
  { id: "ash", name: "Ash Madu", type: "wood", color: "#c99a55" },
  { id: "walnut", name: "Walnut", type: "wood", color: "#5b3a24" },
];

export const finishById = (id: string) =>
  FINISHES.find((f) => f.id === id) ?? FINISHES[0];

export type Option<T extends string = string> = {
  id: T;
  name: string;
  hint?: string;
  price: number;
  color?: string;
};

export const BODY_OPTIONS: Option<BodyId>[] = [
  { id: "contour", name: "Contour", hint: "Double-cut, ringan, lincah", price: 0 },
  { id: "singlecut", name: "Single-cut", hint: "Tebal, sustain panjang", price: 600_000 },
  { id: "offset", name: "Offset", hint: "Pinggang dalam, nyaman diduduki", price: 300_000 },
  { id: "acoustic", name: "Dreadnought", hint: "Akustik, lubang suara", price: 1_200_000 },
];

export const GLOSS_OPTIONS: Option<Gloss>[] = [
  { id: "gloss", name: "Kilap", price: 0 },
  { id: "satin", name: "Satin", price: 0 },
  { id: "matte", name: "Doff", price: 0 },
];

export const NECK_OPTIONS: Option[] = [
  { id: "maple", name: "Maple", hint: "Terang, cepat", price: 0, color: "#d9b27a" },
  { id: "roasted", name: "Maple panggang", hint: "Stabil, hangat", price: 500_000, color: "#a56d38" },
  { id: "dark", name: "Wenge", hint: "Gelap, padat", price: 400_000, color: "#3a2517" },
];

export const FRETBOARD_OPTIONS: Option[] = [
  { id: "rosewood", name: "Rosewood", price: 0, color: "#3d2218" },
  { id: "ebony", name: "Eboni", price: 700_000, color: "#14110f" },
  { id: "maple", name: "Maple", price: 0, color: "#dcb67d" },
];

export const PICKUP_OPTIONS: Record<Kind, Option[]> = {
  guitar: [
    { id: "sss", name: "Single-coil x3", hint: "Jernih, berkilau", price: 0 },
    { id: "hss", name: "HSS", hint: "Serba bisa", price: 600_000 },
    { id: "hh", name: "Humbucker x2", hint: "Tebal, hangat", price: 900_000 },
    { id: "ss", name: "Single-coil x2", hint: "Sederhana, tajam", price: 0 },
  ],
  bass: [
    { id: "jj", name: "Jazz x2", hint: "Lugas, bergigi", price: 0 },
    { id: "pj", name: "Split + Jazz", hint: "Bulat dengan tepi", price: 500_000 },
    { id: "hh", name: "Humbucker x2", hint: "Berotot", price: 900_000 },
  ],
};

export const COVER_OPTIONS: Option[] = [
  { id: "cream", name: "Krem", price: 0, color: "#e6dbbd" },
  { id: "black", name: "Hitam", price: 0, color: "#161515" },
  { id: "white", name: "Putih", price: 0, color: "#f0eee8" },
  { id: "chrome", name: "Krom", price: 120_000, color: "#cfd2d5" },
];

export const GUARD_OPTIONS: Option[] = [
  { id: "none", name: "Tanpa", price: 0 },
  { id: "white", name: "Putih", price: 80_000, color: "#f1eee6" },
  { id: "black", name: "Hitam", price: 80_000, color: "#171717" },
  { id: "tortoise", name: "Tortoise", price: 140_000, color: "#6b3a1a" },
  { id: "mint", name: "Mint", price: 80_000, color: "#a8cdb4" },
];

export const HARDWARE_OPTIONS: Option[] = [
  { id: "chrome", name: "Krom", price: 0, color: "#d6d9dc" },
  { id: "gold", name: "Emas", price: 750_000, color: "#cfa247" },
  { id: "black", name: "Hitam", price: 250_000, color: "#1a1a1a" },
];

export const STRING_OPTIONS: Option[] = [
  { id: "nickel", name: "Nikel", hint: "Perak, klasik", price: 0, color: "#cfd2d6" },
  { id: "bronze", name: "Perunggu", hint: "Emas, hangat", price: 60_000, color: "#c9a05a" },
  { id: "black", name: "Hitam berlapis", hint: "Awet", price: 90_000, color: "#232323" },
  { id: "red", name: "Merah berlapis", price: 120_000, color: "#c8252b" },
  { id: "blue", name: "Biru berlapis", price: 120_000, color: "#2a68c9" },
  { id: "green", name: "Hijau berlapis", price: 120_000, color: "#3aa46a" },
];

export const GAUGE_OPTIONS: Option[] = [
  { id: "light", name: "Ringan", hint: ".009 / mudah ditekan", price: 0 },
  { id: "regular", name: "Standar", hint: ".010 / seimbang", price: 0 },
  { id: "heavy", name: "Berat", hint: ".011 / padat", price: 0 },
];

export type StickerShape =
  | "bolt"
  | "star"
  | "heart"
  | "moon"
  | "flame"
  | "leaf"
  | "note"
  | "wave"
  | "sun"
  | "target"
  | "text";

export const STICKER_SHAPES: { id: StickerShape; name: string }[] = [
  { id: "bolt", name: "Petir" },
  { id: "star", name: "Bintang" },
  { id: "heart", name: "Hati" },
  { id: "moon", name: "Bulan" },
  { id: "flame", name: "Api" },
  { id: "leaf", name: "Daun" },
  { id: "note", name: "Not" },
  { id: "wave", name: "Gelombang" },
  { id: "sun", name: "Matahari" },
  { id: "target", name: "Target" },
  { id: "text", name: "Teks" },
];

export const STICKER_COLORS = [
  "#f4efe3",
  "#17161a",
  "#e8a53c",
  "#dd5a2c",
  "#c8252b",
  "#2f7893",
  "#8cc7ae",
];

export type Sticker = {
  uid: string;
  shape: StickerShape;
  color: string;
  text: string;
  x: number;
  y: number;
  scale: number;
  rot: number;
};

export type GuitarConfig = {
  kind: Kind;
  body: BodyId;
  finish: string;
  gloss: Gloss;
  neck: string;
  fretboard: string;
  pickups: string;
  cover: string;
  guard: string;
  hardware: string;
  strings: string;
  gauge: string;
  stickers: Sticker[];
};

export const DEFAULT_CONFIG: GuitarConfig = {
  kind: "guitar",
  body: "contour",
  finish: "madu",
  gloss: "gloss",
  neck: "maple",
  fretboard: "rosewood",
  pickups: "sss",
  cover: "cream",
  guard: "tortoise",
  hardware: "chrome",
  strings: "nickel",
  gauge: "regular",
  stickers: [],
};

export const BASE_PRICE: Record<Kind, number> = {
  guitar: 6_500_000,
  bass: 7_200_000,
};
export const STICKER_PRICE = 45_000;
export const MAX_STICKERS = 6;

const find = (list: Option[], id: string) => list.find((o) => o.id === id);

export type PriceLine = { label: string; price: number };

export function priceLines(cfg: GuitarConfig): PriceLine[] {
  const finish = finishById(cfg.finish);
  const finishPrice =
    finish.type === "solid"
      ? 0
      : finish.type === "metallic"
        ? 350_000
        : finish.type === "burst"
          ? 450_000
          : 700_000;
  const lines: PriceLine[] = [
    { label: cfg.kind === "bass" ? "Bass dasar" : "Gitar dasar", price: BASE_PRICE[cfg.kind] },
    { label: `Bentuk ${find(BODY_OPTIONS, cfg.body)?.name}`, price: find(BODY_OPTIONS, cfg.body)?.price ?? 0 },
    { label: `Warna ${finish.name}`, price: finishPrice },
    { label: `Leher ${find(NECK_OPTIONS, cfg.neck)?.name}`, price: find(NECK_OPTIONS, cfg.neck)?.price ?? 0 },
    { label: `Fretboard ${find(FRETBOARD_OPTIONS, cfg.fretboard)?.name}`, price: find(FRETBOARD_OPTIONS, cfg.fretboard)?.price ?? 0 },
    { label: `Pickup ${find(PICKUP_OPTIONS[cfg.kind], cfg.pickups)?.name}`, price: find(PICKUP_OPTIONS[cfg.kind], cfg.pickups)?.price ?? 0 },
    { label: `Cover ${find(COVER_OPTIONS, cfg.cover)?.name}`, price: find(COVER_OPTIONS, cfg.cover)?.price ?? 0 },
    { label: `Hardware ${find(HARDWARE_OPTIONS, cfg.hardware)?.name}`, price: find(HARDWARE_OPTIONS, cfg.hardware)?.price ?? 0 },
    { label: `Senar ${find(STRING_OPTIONS, cfg.strings)?.name}`, price: find(STRING_OPTIONS, cfg.strings)?.price ?? 0 },
  ];
  if (cfg.body !== "acoustic" && cfg.guard !== "none") {
    lines.push({ label: `Pickguard ${find(GUARD_OPTIONS, cfg.guard)?.name}`, price: find(GUARD_OPTIONS, cfg.guard)?.price ?? 0 });
  }
  if (cfg.stickers.length) {
    lines.push({ label: `Stiker x${cfg.stickers.length}`, price: cfg.stickers.length * STICKER_PRICE });
  }
  return lines.filter((l, i) => i === 0 || l.price !== 0);
}

export const totalPrice = (cfg: GuitarConfig) =>
  priceLines(cfg).reduce((s, l) => s + l.price, 0);

export const rupiah = (n: number) =>
  "Rp " + Math.round(n).toLocaleString("id-ID");

/* ---------- Katalog contoh ---------- */

export type Product = {
  slug: string;
  kind: Kind;
  brand: string;
  name: string;
  line: string;
  summary: string;
  body: BodyId;
  pickups: string;
  neck: string;
  fretboard: string;
  hardware: string;
  guard: string;
  cover: string;
  price: number;
  finishes: string[];
  specs: [string, string][];
};

export const PRODUCTS: Product[] = [
  {
    slug: "halden-sable",
    kind: "guitar",
    brand: "Halden",
    name: "Sable",
    line: "Elektrik, double-cut",
    summary:
      "Body alder ringan dengan tiga single-coil. Bunyinya jernih dan berkilau, cocok untuk funk, pop, dan blues.",
    body: "contour",
    pickups: "sss",
    neck: "maple",
    fretboard: "rosewood",
    hardware: "chrome",
    guard: "tortoise",
    cover: "cream",
    price: 8_990_000,
    finishes: ["madu", "pantai", "gading", "delima", "mint", "arang"],
    specs: [
      ["Body", "Alder"],
      ["Leher", "Maple, profil C"],
      ["Fretboard", "Rosewood, 22 fret"],
      ["Skala", "648 mm"],
      ["Pickup", "3 single-coil"],
      ["Jembatan", "Tremolo 6 titik"],
    ],
  },
  {
    slug: "halden-kestrel",
    kind: "guitar",
    brand: "Halden",
    name: "Kestrel",
    line: "Elektrik, offset",
    summary:
      "Bentuk offset yang seimbang saat dimainkan sambil duduk. Dua single-coil lebar memberi nada surf dan indie yang basah.",
    body: "offset",
    pickups: "ss",
    neck: "maple",
    fretboard: "maple",
    hardware: "chrome",
    guard: "mint",
    cover: "white",
    price: 9_750_000,
    finishes: ["mint", "bara", "kabut", "gading", "pantai"],
    specs: [
      ["Body", "Poplar"],
      ["Leher", "Maple, profil D"],
      ["Fretboard", "Maple, 21 fret"],
      ["Skala", "648 mm"],
      ["Pickup", "2 single-coil lebar"],
      ["Jembatan", "Floating tremolo"],
    ],
  },
  {
    slug: "brightwater-hollin",
    kind: "guitar",
    brand: "Brightwater",
    name: "Hollin LC",
    line: "Elektrik, single-cut",
    summary:
      "Body mahoni tebal dengan dua humbucker. Sustain panjang dan tengah yang berotot untuk rock dan jazz.",
    body: "singlecut",
    pickups: "hh",
    neck: "roasted",
    fretboard: "ebony",
    hardware: "gold",
    guard: "none",
    cover: "chrome",
    price: 14_500_000,
    finishes: ["cherry", "madu", "arang", "pinus", "walnut"],
    specs: [
      ["Body", "Mahoni dengan top maple"],
      ["Leher", "Mahoni, profil slim"],
      ["Fretboard", "Eboni, 22 fret"],
      ["Skala", "628 mm"],
      ["Pickup", "2 humbucker"],
      ["Jembatan", "Tune-o-matic + stopbar"],
    ],
  },
  {
    slug: "brightwater-orchard",
    kind: "guitar",
    brand: "Brightwater",
    name: "Orchard D",
    line: "Akustik, dreadnought",
    summary:
      "Top spruce padat, punggung dan sisi mahoni. Bass yang penuh dan proyeksi kuat untuk strumming dan fingerpicking.",
    body: "acoustic",
    pickups: "sss",
    neck: "maple",
    fretboard: "rosewood",
    hardware: "chrome",
    guard: "none",
    cover: "black",
    price: 7_450_000,
    finishes: ["maple", "ash", "walnut", "madu", "arang"],
    specs: [
      ["Top", "Spruce solid"],
      ["Punggung dan sisi", "Mahoni"],
      ["Leher", "Mahoni, profil C"],
      ["Fretboard", "Rosewood, 20 fret"],
      ["Skala", "645 mm"],
      ["Tuner", "Tertutup, rasio 18:1"],
    ],
  },
  {
    slug: "corvane-rook",
    kind: "guitar",
    brand: "Corvane",
    name: "Rook",
    line: "Elektrik, single-cut",
    summary:
      "Satu bentuk tebal dengan finish gelap dan hardware hitam. Dibuat untuk drop-tuning dan gain tinggi.",
    body: "singlecut",
    pickups: "hh",
    neck: "dark",
    fretboard: "ebony",
    hardware: "black",
    guard: "none",
    cover: "black",
    price: 12_800_000,
    finishes: ["arang", "lumut", "cherry", "kabut"],
    specs: [
      ["Body", "Mahoni"],
      ["Leher", "Wenge, profil slim"],
      ["Fretboard", "Eboni, 24 fret"],
      ["Skala", "635 mm"],
      ["Pickup", "2 humbucker keramik"],
      ["Hardware", "Hitam doff"],
    ],
  },
  {
    slug: "corvane-latch",
    kind: "guitar",
    brand: "Corvane",
    name: "Latch",
    line: "Elektrik, double-cut",
    summary:
      "Humbucker di jembatan dan dua single-coil di depan. Satu gitar untuk riff tebal sampai petikan bersih.",
    body: "contour",
    pickups: "hss",
    neck: "maple",
    fretboard: "rosewood",
    hardware: "chrome",
    guard: "black",
    cover: "black",
    price: 10_900_000,
    finishes: ["bara", "kabut", "arang", "mustard", "pantai"],
    specs: [
      ["Body", "Ash"],
      ["Leher", "Maple, profil C"],
      ["Fretboard", "Rosewood, 22 fret"],
      ["Skala", "648 mm"],
      ["Pickup", "1 humbucker, 2 single-coil"],
      ["Jembatan", "Tremolo 2 titik"],
    ],
  },
  {
    slug: "halden-drift",
    kind: "bass",
    brand: "Halden",
    name: "Drift Bass",
    line: "Bass 4 senar, offset",
    summary:
      "Dua pickup jazz dengan leher ramping. Nada lugas dan bergigi yang mudah duduk di dalam campuran band.",
    body: "offset",
    pickups: "jj",
    neck: "maple",
    fretboard: "rosewood",
    hardware: "chrome",
    guard: "white",
    cover: "white",
    price: 11_200_000,
    finishes: ["mint", "madu", "arang", "pantai", "gading"],
    specs: [
      ["Body", "Alder"],
      ["Leher", "Maple, profil C"],
      ["Fretboard", "Rosewood, 20 fret"],
      ["Skala", "864 mm"],
      ["Pickup", "2 jazz"],
      ["Senar", "4, .045 sampai .105"],
    ],
  },
  {
    slug: "corvane-anvil",
    kind: "bass",
    brand: "Corvane",
    name: "Anvil Bass",
    line: "Bass 4 senar, double-cut",
    summary:
      "Pickup split dan jazz dalam satu body. Bulat di bawah, ada tepi di atas, dengan hardware hitam yang tahan banting.",
    body: "contour",
    pickups: "pj",
    neck: "dark",
    fretboard: "ebony",
    hardware: "black",
    guard: "black",
    cover: "black",
    price: 12_400_000,
    finishes: ["arang", "lumut", "delima", "kabut"],
    specs: [
      ["Body", "Ash"],
      ["Leher", "Wenge, profil D"],
      ["Fretboard", "Eboni, 20 fret"],
      ["Skala", "864 mm"],
      ["Pickup", "1 split, 1 jazz"],
      ["Senar", "4, .045 sampai .105"],
    ],
  },
  {
    slug: "brightwater-tidewater",
    kind: "bass",
    brand: "Brightwater",
    name: "Tidewater 4",
    line: "Bass 4 senar, single-cut",
    summary:
      "Dua humbucker dengan body tebal. Sustain panjang dan bawah yang berat untuk rock dan blues.",
    body: "singlecut",
    pickups: "hh",
    neck: "roasted",
    fretboard: "ebony",
    hardware: "gold",
    guard: "none",
    cover: "chrome",
    price: 15_200_000,
    finishes: ["cherry", "madu", "pinus", "walnut"],
    specs: [
      ["Body", "Mahoni"],
      ["Leher", "Maple panggang"],
      ["Fretboard", "Eboni, 20 fret"],
      ["Skala", "864 mm"],
      ["Pickup", "2 humbucker"],
      ["Senar", "4, .045 sampai .105"],
    ],
  },
];

export const productBySlug = (slug: string) =>
  PRODUCTS.find((p) => p.slug === slug);

export const productsOf = (kind: Kind) =>
  PRODUCTS.filter((p) => p.kind === kind);

export function configFromProduct(p: Product, finish?: string): GuitarConfig {
  return {
    ...DEFAULT_CONFIG,
    kind: p.kind,
    body: p.body,
    finish: finish ?? p.finishes[0],
    gloss: "gloss",
    neck: p.neck,
    fretboard: p.fretboard,
    pickups: p.pickups,
    cover: p.cover,
    guard: p.guard,
    hardware: p.hardware,
    strings: p.hardware === "black" ? "black" : p.hardware === "gold" ? "bronze" : "nickel",
    gauge: p.kind === "bass" ? "regular" : "regular",
    stickers: [],
  };
}

export const CATEGORIES: {
  slug: string;
  name: string;
  line: string;
  live: boolean;
}[] = [
  { slug: "guitar", name: "Gitar", line: "Elektrik dan akustik", live: true },
  { slug: "bass", name: "Bass", line: "Empat senar", live: true },
  { slug: "ukulele", name: "Ukulele", line: "Segera hadir", live: false },
  { slug: "keyboard", name: "Keyboard", line: "Segera hadir", live: false },
  { slug: "drum", name: "Drum", line: "Segera hadir", live: false },
];

export const categoryKind = (slug: string): Kind | null =>
  slug === "guitar" ? "guitar" : slug === "bass" ? "bass" : null;
