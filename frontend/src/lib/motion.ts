/**
 * Animasi aktif secara bawaan, walau setelan sistem mengurangi gerak.
 * Pengunjung yang terganggu gerakan mematikannya lewat tombol di footer.
 */
export const MOTION_KEY = "nadaloka-motion";

/** Dibaca dari <html data-motion>, yang dipasang skrip awal di layout. */
export const motionOff = () =>
  typeof document !== "undefined" && document.documentElement.dataset.motion === "off";
