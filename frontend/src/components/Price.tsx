"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect } from "react";
import { rupiah } from "@/lib/catalog";

/** Harga yang menghitung naik-turun saat pilihan berubah. */
export function Price({ value }: { value: number }) {
  const amount = useMotionValue(value);
  const text = useTransform(amount, (v) => rupiah(Math.round(v)));

  useEffect(() => {
    const run = animate(amount, value, { duration: 0.5, ease: "easeOut" });
    return () => run.stop();
  }, [amount, value]);

  return (
    <strong>
      <motion.span aria-hidden="true">{text}</motion.span>
      <span className="sr-only" aria-live="polite">{rupiah(value)}</span>
    </strong>
  );
}
