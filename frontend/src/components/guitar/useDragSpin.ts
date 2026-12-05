"use client";

import * as THREE from "three";
import { useMemo, useRef, type MouseEvent, type PointerEvent } from "react";

/** Satu geseran selebar elemen = satu putaran penuh. */
const TURN = Math.PI * 2;
const SLOP = 5;
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);

/** `q` adalah putaran dari geseran, terhadap sumbu layar. */
export type Spin = { q: THREE.Quaternion; dragging: boolean; touched: boolean };

function rotate(q: THREE.Quaternion, yaw: number, pitch: number) {
  const step = new THREE.Quaternion().setFromAxisAngle(X, pitch);
  step.multiply(new THREE.Quaternion().setFromAxisAngle(Y, yaw));
  q.premultiply(step).normalize();
}

/** Dekati putaran tujuan dengan halus; dipanggil tiap frame. */
export function followSpin(current: THREE.Quaternion, spin: Spin, delta: number, instant = false) {
  current.slerp(spin.q, instant ? 1 : 1 - Math.exp(-9 * delta));
}

/** Seberapa rebah alat setelah diputar (0 tegak, 1 mendatar), untuk menjauhkan kamera. */
export function sideways(q: THREE.Quaternion) {
  return Math.abs(2 * (q.x * q.y - q.w * q.z));
}

/** Kembali ke posisi semula. */
export function resetSpin(spin: Spin) {
  spin.q.identity();
  spin.touched = false;
}

/**
 * Geser ke mana saja untuk memutar instrumen tanpa batas; klik dua kali untuk mengulang.
 * Di layar sentuh, usapan yang dimulai tegak tetap menggulir halaman (lihat .spin di CSS).
 */
export function useDragSpin() {
  const spin = useRef<Spin>({ q: new THREE.Quaternion(), dragging: false, touched: false });
  const drag = useRef({ id: -1, x: 0, y: 0, moved: false, vx: 0, vy: 0, time: 0 });

  const bind = useMemo(() => {
    const clamp = (v: number) => Math.max(-1.6, Math.min(1.6, v));
    const end = (e: PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (e.pointerId !== d.id) return;
      d.id = -1;
      spin.current.dragging = false;
      // lepasan yang cepat meluncur sedikit lagi; peredaman di useFrame yang menghaluskannya
      if (d.moved && e.timeStamp - d.time < 80) {
        rotate(spin.current.q, clamp(d.vx * 160), clamp(d.vy * 160));
      }
    };
    return {
      onPointerDown(e: PointerEvent<HTMLElement>) {
        if (e.button !== 0) return;
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, vx: 0, vy: 0, time: e.timeStamp };
      },
      onPointerMove(e: PointerEvent<HTMLElement>) {
        const d = drag.current;
        if (e.pointerId !== d.id) return;
        // tombol sudah dilepas di luar area
        if (e.buttons === 0) return end(e);
        if (!d.moved) {
          if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < SLOP) return;
          d.moved = true;
          spin.current.dragging = spin.current.touched = true;
          // tetap menerima gerakan walau kursor keluar dari area
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        const unit = TURN / e.currentTarget.clientWidth;
        const yaw = (e.clientX - d.x) * unit;
        const pitch = (e.clientY - d.y) * unit;
        rotate(spin.current.q, yaw, pitch);
        const dt = Math.max(e.timeStamp - d.time, 8);
        d.vx = yaw / dt;
        d.vy = pitch / dt;
        d.time = e.timeStamp;
        d.x = e.clientX;
        d.y = e.clientY;
      },
      onPointerUp: end,
      onPointerCancel: end,
      onDoubleClick() {
        resetSpin(spin.current);
      },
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
