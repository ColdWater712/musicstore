import * as THREE from "three";
import type { StickerShape } from "./catalog";

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function toTexture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

function shade(hex: string, k: number) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, k);
  return "#" + c.getHexString();
}

/** Serat kayu memanjang ke arah vertikal (sumbu Y gitar). */
export function woodTexture(base: string, seed = 7, contrast = 0.1) {
  const w = 512;
  const h = 1024;
  const c = canvas(w, h);
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  const rnd = seeded(seed);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * w;
    const wd = 0.6 + rnd() * 3.2;
    const dark = rnd() > 0.45;
    g.strokeStyle = shade(base, (dark ? -1 : 1) * contrast * (0.3 + rnd() * 0.9));
    g.globalAlpha = 0.18 + rnd() * 0.3;
    g.lineWidth = wd;
    g.beginPath();
    const wob = 4 + rnd() * 14;
    const ph = rnd() * 6;
    for (let y = 0; y <= h; y += 16) {
      const xx = x + Math.sin(y / 90 + ph) * wob * 0.35 + Math.sin(y / 31 + ph) * 1.2;
      if (y === 0) g.moveTo(xx, y);
      else g.lineTo(xx, y);
    }
    g.stroke();
  }
  g.globalAlpha = 1;
  return toTexture(c);
}

/** Sunburst: tengah terang, tepi gelap. */
export function burstTexture(center: string, edge: string) {
  const w = 512;
  const h = 512;
  const c = canvas(w, h);
  const g = c.getContext("2d")!;
  g.fillStyle = edge;
  g.fillRect(0, 0, w, h);
  const grad = g.createRadialGradient(w / 2, h * 0.52, 20, w / 2, h * 0.52, w * 0.62);
  grad.addColorStop(0, center);
  grad.addColorStop(0.5, center);
  grad.addColorStop(0.82, shade(edge, 0.06));
  grad.addColorStop(1, edge);
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  return toTexture(c);
}

export function tortoiseTexture() {
  const c = canvas(512, 512);
  const g = c.getContext("2d")!;
  g.fillStyle = "#6a3513";
  g.fillRect(0, 0, 512, 512);
  const rnd = seeded(11);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const r = 20 + rnd() * 70;
    const gr = g.createRadialGradient(x, y, 2, x, y, r);
    const a = rnd() > 0.5 ? "rgba(232,164,52,0.75)" : "rgba(24,8,2,0.7)";
    gr.addColorStop(0, a);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return toTexture(c);
}

type Part = { d: string; stroke?: number };

export const STICKER_PATHS: Record<Exclude<StickerShape, "text">, Part[]> = {
  bolt: [{ d: "M58 4 L22 56 L46 56 L38 96 L78 40 L54 40 Z" }],
  star: [{ d: "M50 6 L61 38 L95 38 L67 58 L78 92 L50 71 L22 92 L33 58 L5 38 L39 38 Z" }],
  heart: [{ d: "M50 90 C10 58 6 30 28 18 C40 12 50 22 50 30 C50 22 60 12 72 18 C94 30 90 58 50 90 Z" }],
  moon: [{ d: "M62 8 A42 42 0 1 0 92 66 A34 34 0 1 1 62 8 Z" }],
  flame: [{ d: "M50 4 C58 24 82 34 80 60 C78 82 62 96 50 96 C34 96 20 82 20 62 C20 46 32 40 38 28 C40 36 44 40 48 40 C52 28 46 16 50 4 Z" }],
  leaf: [{ d: "M12 88 C12 40 44 12 90 10 C88 56 60 90 12 88 Z" }],
  note: [{ d: "M40 8 L78 18 L78 30 L52 24 L52 72 C52 82 42 90 30 90 C18 90 10 83 10 75 C10 66 20 60 32 60 C36 60 38 61 40 62 Z" }],
  wave: [{ d: "M12 40 h8 v20 h-8 Z M28 24 h8 v52 h-8 Z M44 8 h8 v84 h-8 Z M60 24 h8 v52 h-8 Z M76 40 h8 v20 h-8 Z" }],
  sun: [
    { d: "M50 28 a22 22 0 1 0 0.01 0 Z" },
    { d: "M50 4 v14 M50 82 v14 M4 50 h14 M82 50 h14 M18 18 l10 10 M72 72 l10 10 M82 18 l-10 10 M28 72 l-10 10", stroke: 7 },
  ],
  target: [
    { d: "M50 10 a40 40 0 1 0 0.01 0 Z", stroke: 7 },
    { d: "M50 28 a22 22 0 1 0 0.01 0 Z", stroke: 7 },
    { d: "M50 42 a8 8 0 1 0 0.01 0 Z" },
  ],
};

export function stickerTexture(shape: StickerShape, color: string, text: string) {
  const s = 256;
  const c = canvas(s, s);
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, s, s);
  g.fillStyle = color;
  g.strokeStyle = color;
  if (shape === "text") {
    const label = (text || "Nadaloka").slice(0, 14);
    g.textAlign = "center";
    g.textBaseline = "middle";
    const family = getComputedStyle(document.body).fontFamily;
    let size = 120;
    g.font = `700 ${size}px ${family}`;
    while (g.measureText(label).width > s - 20 && size > 20) {
      size -= 4;
      g.font = `700 ${size}px ${family}`;
    }
    g.fillText(label, s / 2, s / 2);
  } else {
    g.scale(s / 100, s / 100);
    g.lineCap = "round";
    g.lineJoin = "round";
    for (const p of STICKER_PATHS[shape]) {
      const path = new Path2D(p.d);
      if (p.stroke) {
        g.lineWidth = p.stroke;
        g.stroke(path);
      } else {
        g.fill(path);
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Swatch 2D untuk UI (tanpa three). */
export function swatchBackground(f: { type: string; color: string; color2?: string }) {
  if (f.type === "burst")
    return `radial-gradient(circle at 50% 50%, ${f.color} 40%, ${f.color2} 100%)`;
  if (f.type === "wood")
    return `repeating-linear-gradient(95deg, ${f.color} 0 5px, ${shade(f.color, -0.05)} 5px 7px)`;
  if (f.type === "metallic")
    return `linear-gradient(135deg, ${shade(f.color, 0.14)}, ${f.color} 50%, ${shade(f.color, -0.12)})`;
  return f.color;
}
