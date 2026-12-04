"use client";

import { useMemo, useRef, type MouseEvent, type PointerEvent } from "react";

/** Satu geseran selebar elemen = satu putaran penuh. */
const TURN = Math.PI * 2;
const SLOP = 5;

export type Spin = { angle: number; dragging: boolean; touched: boolean };

/**
 * Geser mendatar untuk memutar instrumen tanpa batas.
 * Geseran tegak tetap menggulir halaman di layar sentuh (lihat .spin di CSS).
 */
export function useDragSpin() {
  const spin = useRef<Spin>({ angle: 0, dragging: false, touched: false });
  const drag = useRef({ id: -1, startX: 0, lastX: 0, moved: false, speed: 0, time: 0 });

  const bind = useMemo(() => {
    const end = (e: PointerEvent<HTMLElement>) => {
      if (e.pointerId !== drag.current.id) return;
      drag.current.id = -1;
      spin.current.dragging = false;
      // lepasan yang cepat meluncur sedikit lagi; peredaman di useFrame yang menghaluskannya
      if (drag.current.moved && e.timeStamp - drag.current.time < 80) {
        spin.current.angle += Math.max(-1.6, Math.min(1.6, drag.current.speed * 160));
      }
    };
    return {
      onPointerDown(e: PointerEvent<HTMLElement>) {
        if (e.button !== 0) return;
        drag.current = { id: e.pointerId, startX: e.clientX, lastX: e.clientX, moved: false, speed: 0, time: e.timeStamp };
      },
      onPointerMove(e: PointerEvent<HTMLElement>) {
        const d = drag.current;
        if (e.pointerId !== d.id) return;
        // tombol sudah dilepas di luar area
        if (e.buttons === 0) return end(e);
        if (!d.moved) {
          if (Math.abs(e.clientX - d.startX) < SLOP) return;
          d.moved = true;
          spin.current.dragging = spin.current.touched = true;
          // tetap menerima gerakan walau kursor keluar dari area
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        const turned = ((e.clientX - d.lastX) / e.currentTarget.clientWidth) * TURN;
        spin.current.angle += turned;
        d.speed = turned / Math.max(e.timeStamp - d.time, 8);
        d.time = e.timeStamp;
        d.lastX = e.clientX;
      },
      onPointerUp: end,
      onPointerCancel: end,
      // setelah menggeser, jangan ikut membuka tautan pembungkusnya
      onClick(e: MouseEvent<HTMLElement>) {
        if (!drag.current.moved) return;
        e.preventDefault();
        e.stopPropagation();
        drag.current.moved = false;
      },
      onDragStart(e: { preventDefault(): void }) {
        e.preventDefault();
      },
    };
  }, []);

  return { spin, bind };
}
