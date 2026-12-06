"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { Price } from "@/components/Price";

// senar dipetik: simpangannya mengecil sampai lurus lagi
const PLUCK = [0, 9, -7, 5, -3.5, 2, -1, 0].map((y) => `M0 10 Q100 ${10 + y} 200 10`);

/**
 * Judul beranda. Nama gitarnya mengikuti gitar yang sedang di tengah panggung dan
 * "senar" di bawahnya bergetar tiap ganti atau disentuh kursor.
 */
export function Pitch({ name, price, href }: { name: string; price: number; href: string }) {
  const [plucks, setPlucks] = useState(0);

  return (
    <div className="pitch" data-enter onPointerEnter={() => setPlucks((n) => n + 1)}>
      <h1 id="hero-h" className="pitch__line">
        Sudah waktunya kamu punya{" "}
        <Link href={href} className="pitch__word">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={name}
              initial={{ y: "60%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-60%", opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {name}.
            </motion.span>
          </AnimatePresence>
          <svg className="pitch__string" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true">
            <motion.path
              key={`${name}-${plucks}`}
              d={PLUCK[PLUCK.length - 1]}
              initial={{ d: PLUCK[0] }}
              animate={{ d: PLUCK }}
              transition={{ duration: 0.8, ease: "linear" }}
            />
          </svg>
        </Link>
      </h1>
      <p className="pitch__offer">
        <Price value={price} />
        <Link href={href} className="btn btn--ghost btn--sm">
          Lihat detail
        </Link>
      </p>
    </div>
  );
}
