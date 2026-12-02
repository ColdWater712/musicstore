"use client";

import { create } from "zustand";
import {
  DEFAULT_CONFIG,
  MAX_STICKERS,
  type GuitarConfig,
  type Kind,
  type Sticker,
} from "@/lib/catalog";

export type Tab =
  | "bentuk"
  | "warna"
  | "leher"
  | "pickup"
  | "hardware"
  | "senar"
  | "stiker";

type BuilderState = {
  cfg: GuitarConfig;
  tab: Tab;
  shot: "full" | "body" | "neck" | "head";
  selected: string | null;
  placing: boolean;
  setCfg: (patch: Partial<GuitarConfig>) => void;
  replace: (cfg: GuitarConfig) => void;
  setKind: (kind: Kind) => void;
  setTab: (t: Tab) => void;
  setShot: (s: BuilderState["shot"]) => void;
  addSticker: (s: Omit<Sticker, "uid" | "x" | "y" | "scale" | "rot">) => void;
  updateSticker: (uid: string, patch: Partial<Sticker>) => void;
  removeSticker: (uid: string) => void;
  select: (uid: string | null) => void;
  setPlacing: (v: boolean) => void;
};

let n = 0;
const uid = () => `s${Date.now().toString(36)}${n++}`;

export const useBuilder = create<BuilderState>((set) => ({
  cfg: DEFAULT_CONFIG,
  tab: "bentuk",
  shot: "full",
  selected: null,
  placing: false,
  setCfg: (patch) => set((s) => ({ cfg: { ...s.cfg, ...patch } })),
  replace: (cfg) => set({ cfg, selected: null, placing: false }),
  setKind: (kind) =>
    set((s) => ({
      cfg: {
        ...s.cfg,
        kind,
        pickups: kind === "bass" ? "jj" : "sss",
        body: s.cfg.body === "acoustic" && kind === "bass" ? "contour" : s.cfg.body,
        stickers: s.cfg.stickers,
      },
    })),
  setTab: (tab) => set({ tab }),
  setShot: (shot) => set({ shot }),
  addSticker: (st) =>
    set((s) => {
      if (s.cfg.stickers.length >= MAX_STICKERS) return s;
      const item: Sticker = {
        ...st,
        uid: uid(),
        x: (s.cfg.stickers.length % 3) * 0.07 - 0.07,
        y: -0.08 - Math.floor(s.cfg.stickers.length / 3) * 0.09,
        scale: 0.09,
        rot: 0,
      };
      return {
        cfg: { ...s.cfg, stickers: [...s.cfg.stickers, item] },
        selected: item.uid,
      };
    }),
  updateSticker: (id, patch) =>
    set((s) => ({
      cfg: {
        ...s.cfg,
        stickers: s.cfg.stickers.map((x) => (x.uid === id ? { ...x, ...patch } : x)),
      },
    })),
  removeSticker: (id) =>
    set((s) => ({
      cfg: { ...s.cfg, stickers: s.cfg.stickers.filter((x) => x.uid !== id) },
      selected: s.selected === id ? null : s.selected,
      placing: s.selected === id ? false : s.placing,
    })),
  select: (selected) => set({ selected }),
  setPlacing: (placing) => set({ placing }),
}));

export const encodeConfig = (cfg: GuitarConfig) =>
  typeof window === "undefined"
    ? ""
    : btoa(unescape(encodeURIComponent(JSON.stringify(cfg))));

export const decodeConfig = (s: string): GuitarConfig | null => {
  try {
    const parsed = JSON.parse(decodeURIComponent(escape(atob(s))));
    if (parsed && typeof parsed === "object" && parsed.body && parsed.finish) {
      return { ...DEFAULT_CONFIG, ...parsed };
    }
  } catch {
    /* tautan rusak */
  }
  return null;
};
