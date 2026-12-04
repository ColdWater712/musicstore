"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect } from "react";
import { useMounted } from "@/lib/mounted";
import type { GuitarConfig } from "@/lib/catalog";

export type CartItem = {
  id: string;
  title: string;
  sub: string;
  price: number;
  qty: number;
  custom?: boolean;
  cfg?: GuitarConfig;
};

type CartState = {
  items: CartItem[];
  add: (item: Omit<CartItem, "qty">) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (item) =>
        set((s) => {
          const found = s.items.find((i) => i.id === item.id);
          if (found)
            return {
              items: s.items.map((i) =>
                i.id === item.id ? { ...i, qty: i.qty + 1 } : i,
              ),
            };
          return { items: [...s.items, { ...item, qty: 1 }] };
        }),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      setQty: (id, qty) =>
        set((s) => ({
          items: s.items
            .map((i) => (i.id === id ? { ...i, qty } : i))
            .filter((i) => i.qty > 0),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: "nadaloka-cart", skipHydration: true },
  ),
);

/** Hydrate sekali di klien agar server dan klien selalu sama pada render pertama. */
export function useCart() {
  const ready = useMounted();
  useEffect(() => {
    useCartStore.persist.rehydrate();
  }, []);
  const items = useCartStore((s) => s.items);
  return { ready, items: ready ? items : [] };
}
