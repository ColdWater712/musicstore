"use client";

import { useSyncExternalStore } from "react";
import { MOTION_KEY, motionOff } from "@/lib/motion";

const subscribe = () => () => {};

export function MotionToggle() {
  const off = useSyncExternalStore(subscribe, motionOff, () => false);
  return (
    <button
      type="button"
      className="motion-toggle"
      onClick={() => {
        try {
          localStorage.setItem(MOTION_KEY, off ? "on" : "off");
        } catch {}
        // muat ulang supaya semua animasi dibangun ulang dengan setelan baru
        window.location.reload();
      }}
    >
      {off ? "Nyalakan animasi" : "Matikan animasi"}
    </button>
  );
}
