"use client";

import Lenis from "lenis";
import { MotionGlobalConfig } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { motionOff } from "@/lib/motion";
import { getLenis, setLenis } from "@/lib/scroll";

/** Gulir halus Lenis yang berjalan di detak yang sama dengan GSAP. */
export function SmoothScroll() {
  const path = usePathname();

  useEffect(() => {
    // tombol "Matikan animasi" juga mematikan Motion dan Lenis
    if (motionOff()) {
      MotionGlobalConfig.skipAnimations = true;
      return;
    }
    const lenis = new Lenis({ lerp: 0.1, allowNestedScroll: true, anchors: true });
    const tick = (seconds: number) => lenis.raf(seconds * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    setLenis(lenis);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // pindah halaman: buang sisa luncuran supaya halaman baru tidak ikut tergulir
  useEffect(() => {
    const lenis = getLenis();
    lenis?.stop();
    lenis?.start();
  }, [path]);

  return null;
}
