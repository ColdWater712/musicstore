"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Price } from "@/components/Price";
import { motionOff } from "@/lib/motion";

export type PitchItem = { slug: string; name: string; from: number };

const EVERY_MS = 2800;
// senar dipetik: simpangannya mengecil sampai lurus lagi
const PLUCK = [0, 9, -7, 5, -3.5, 2, -1, 0].map((y) => `M0 10 Q100 ${10 + y} 200 10`);

/**
 * Ajakan di puncak beranda. Nama alatnya berganti sendiri dan "senar" di bawahnya
 * bergetar tiap ganti. Pergantian berhenti selama disentuh kursor atau difokus.
 */
export function Pitch({ items }: { items: PitchItem[] }) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const [plucks, setPlucks] = useState(0);
  const item = items[index];

  useEffect(() => {
    if (held) return;
    const timer = window.setInterval(() => {
      if (!motionOff() && !document.hidden) setIndex((i) => (i + 1) % items.length);
    }, EVERY_MS);
    return () => window.clearInterval(timer);
  }, [held, items.length]);

  return (
    <div
      className="pitch"
      data-enter
      onPointerEnter={() => {
        setHeld(true);
        setPlucks((n) => n + 1);
      }}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <p className="pitch__line">
        Sudah waktunya kamu punya{" "}
        <Link href={`/instruments/${item.slug}`} className="pitch__word">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={item.slug}
              initial={{ y: "60%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-60%", opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {item.name.toLowerCase()}.
            </motion.span>
          </AnimatePresence>
          <svg className="pitch__string" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true">
            <motion.path
              key={`${item.slug}-${plucks}`}
              d={PLUCK[PLUCK.length - 1]}
              initial={{ d: PLUCK[0] }}
              animate={{ d: PLUCK }}
              transition={{ duration: 0.8, ease: "linear" }}
            />
          </svg>
        </Link>
      </p>
      <p className="pitch__offer">
        <span>
          Mulai <Price value={item.from} />
        </span>
        <Link href={`/instruments/${item.slug}`} className="btn btn--ghost btn--sm">
          Lihat {item.name.toLowerCase()}
        </Link>
      </p>
    </div>
  );
}
