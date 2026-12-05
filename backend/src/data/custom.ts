// Harga dan pilihan gitar rakitan. Server menghitung sendiri, tidak memercayai harga dari browser.
// Samakan dengan frontend/src/lib/catalog.ts; test/pricing.test.ts membandingkan keduanya.
import type { BodyId, Kind } from "../types.ts";

type Named = Record<string, { name: string; price: number }>;

const named = (list: [string, string, number][]): Named =>
  Object.fromEntries(list.map(([id, name, price]) => [id, { name, price }]));

const priced = (price: number, list: [string, string][]) =>
  list.map(([id, name]): [string, string, number] => [id, name, price]);

export const FINISHES = named([
  ...priced(0, [
    ["arang", "Hitam Arang"],
    ["gading", "Putih Gading"],
    ["delima", "Merah Delima"],
    ["pantai", "Biru Pantai"],
    ["pinus", "Hijau Pinus"],
    ["mustard", "Kuning Mustard"],
    ["mint", "Hijau Mint"],
    ["bara", "Oranye Bara"],
  ]),
  ...priced(350_000, [
    ["kabut", "Perak Kabut"],
    ["lumut", "Hijau Lumut Metalik"],
  ]),
  ...priced(450_000, [
    ["madu", "Sunburst Madu"],
    ["cherry", "Cherry Burst"],
  ]),
  ...priced(700_000, [
    ["maple", "Maple Alami"],
    ["ash", "Ash Madu"],
    ["walnut", "Walnut"],
  ]),
]);

export const BASE_PRICE: Record<Kind, number> = { guitar: 6_500_000, bass: 7_200_000 };
export const STICKER_PRICE = 45_000;
export const MAX_STICKERS = 6;

export const BODIES: Record<BodyId, { name: string; price: number }> = {
  contour: { name: "Contour", price: 0 },
  singlecut: { name: "Single-cut", price: 600_000 },
  offset: { name: "Offset", price: 300_000 },
  acoustic: { name: "Dreadnought", price: 1_200_000 },
};

export const NECKS = named([
  ["maple", "Maple", 0],
  ["roasted", "Maple panggang", 500_000],
  ["dark", "Wenge", 400_000],
]);

export const FRETBOARDS = named([
  ["rosewood", "Rosewood", 0],
  ["ebony", "Eboni", 700_000],
  ["maple", "Maple", 0],
]);

export const PICKUPS: Record<Kind, Named> = {
  guitar: named([
    ["sss", "Single-coil x3", 0],
    ["hss", "HSS", 600_000],
    ["hh", "Humbucker x2", 900_000],
    ["ss", "Single-coil x2", 0],
  ]),
  bass: named([
    ["jj", "Jazz x2", 0],
    ["pj", "Split + Jazz", 500_000],
    ["hh", "Humbucker x2", 900_000],
  ]),
};

export const COVERS = named([
  ["cream", "Krem", 0],
  ["black", "Hitam", 0],
  ["white", "Putih", 0],
  ["chrome", "Krom", 120_000],
]);

export const GUARDS = named([
  ["none", "Tanpa", 0],
  ["white", "Putih", 80_000],
  ["black", "Hitam", 80_000],
  ["tortoise", "Tortoise", 140_000],
  ["mint", "Mint", 80_000],
]);

export const HARDWARE = named([
  ["chrome", "Krom", 0],
  ["gold", "Emas", 750_000],
  ["black", "Hitam", 250_000],
]);

export const STRINGS = named([
  ["nickel", "Nikel", 0],
  ["bronze", "Perunggu", 60_000],
  ["black", "Hitam berlapis", 90_000],
  ["red", "Merah berlapis", 120_000],
  ["blue", "Biru berlapis", 120_000],
  ["green", "Hijau berlapis", 120_000],
]);

export const GLOSSES = ["gloss", "satin", "matte"];
export const GAUGES = ["light", "regular", "heavy"];
export const STICKER_SHAPES = [
  "bolt", "star", "heart", "moon", "flame", "leaf", "note", "wave", "sun", "target", "text",
];
