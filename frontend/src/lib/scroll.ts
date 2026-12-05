import type Lenis from "lenis";

/** Lenis yang sedang aktif; kosong bila animasi dimatikan. */
let current: Lenis | null = null;

export const setLenis = (lenis: Lenis | null) => {
  current = lenis;
};
export const getLenis = () => current;

/** Gulir halus ke posisi tertentu, atau langsung bila animasi mati. */
export function scrollToY(y: number) {
  if (current) current.scrollTo(y, { duration: 1.4 });
  else window.scrollTo({ top: y });
}
