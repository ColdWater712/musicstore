"use client";

import * as THREE from "three";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import { Guitar, guitarLayout } from "@/components/guitar/Guitar";
import { Lights, StudioEnv, fitDist } from "@/components/guitar/Scene";
import { EdgeFade } from "@/components/guitar/EdgeFade";
import { followSpin, resetSpin, sideways, useDragSpin, type Spin } from "@/components/guitar/useDragSpin";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { motionOff } from "@/lib/motion";
import { scrollToY } from "@/lib/scroll";
import type { GuitarConfig, Product } from "@/lib/catalog";

/**
 * Bobot tiap close-up, 0..1. Keduanya 0 berarti tampilan utuh, sehingga dari
 * kepala kamera bisa langsung kembali ke utuh tanpa lewat badan.
 */
type Progress = { body: number; head: number; instant: boolean };

/** Posisi korsel (pecahan selama bergeser) dan tinggi titik pandang kamera. */
type Rail = { pos: number; ty: number };

export type HeroItem = { product: Product; cfg: GuitarConfig };

const FOV = 30;
const BACK = -0.7;
/** Usapan sejauh ini (px) di luar gitar tengah berarti ganti gitar. */
const SWIPE = 40;
const UPRIGHT = new THREE.Quaternion();
const lerp = THREE.MathUtils.lerp;
const damp = THREE.MathUtils.damp;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** Jarak melingkar terpendek di korsel berisi `n` alat. */
export const wrapOffset = (d: number, n: number) => ((((d + n / 2) % n) + n) % n) - n / 2;

/** Kamera mengikuti gitar terpilih; juga menggeser korsel ke tujuan. */
function Rig({
  cfg,
  turn,
  progress,
  spin,
  rail,
}: {
  cfg: GuitarConfig;
  turn: number;
  progress: React.RefObject<Progress>;
  spin: React.RefObject<Spin>;
  rail: React.RefObject<Rail>;
}) {
  const sweep = useRef<THREE.DirectionalLight>(null);
  const last = useRef(0);
  const lying = useRef(0);
  const { bridgeY, nutY, centerY } = guitarLayout(cfg);

  useFrame(({ camera }, delta) => {
    const { body, head, instant } = progress.current;
    const full = clamp01(1 - body - head);
    const pos = instant || motionOff() ? turn : damp(rail.current.pos, turn, 6, delta);

    // menggulir ke bidikan lain mengembalikan gitar tegak
    const at = body + head * 2;
    if (Math.abs(at - last.current) > 0.003) resetSpin(spin.current);
    last.current = at;
    lying.current = damp(lying.current, sideways(spin.current.q), 6, delta);
    const mix = (a: number, b: number, c: number) => a * full + b * body + c * head;

    const aspect = (camera as THREE.PerspectiveCamera).aspect;
    // layar sempit butuh jarak lebih jauh agar lebar gitar tetap muat
    const close = Math.max(0.64, 0.55 / Math.max(aspect, 0.4));
    const ty = mix(0, bridgeY + 0.09 - centerY, nutY + 0.02 - centerY);
    const dist = mix(fitDist(cfg, FOV, aspect, 1.14, lying.current), close, close * 0.94);
    camera.position.set(0, ty, dist);
    camera.lookAt(0, ty, 0);
    Object.assign(rail.current, { pos, ty });

    // lampu menyapu: kilau bergerak di permukaan selagi digulir
    if (sweep.current) {
      sweep.current.position.set(mix(-3.5, 0, 3.5), 1.2, 1.4);
      sweep.current.intensity = (1 - full) * 1.8;
    }
  });

  return <directionalLight ref={sweep} color="#ffffff" intensity={0} />;
}

/**
 * Satu gitar di korsel. Yang di tengah bisa diputar dan di-close-up; tetangganya
 * berdiri di belakang, menepi saat close-up, dan disembunyikan di bingkai sempit.
 */
function Slot({
  cfg,
  index,
  count,
  selected,
  auto,
  progress,
  spin,
  rail,
  onPick,
}: {
  cfg: GuitarConfig;
  index: number;
  count: number;
  selected: boolean;
  auto: boolean;
  progress: React.RefObject<Progress>;
  spin: React.RefObject<Spin>;
  rail: React.RefObject<Rail>;
  onPick: () => void;
}) {
  const place = useRef<THREE.Group>(null);
  const pivot = useRef<THREE.Group>(null);
  const shift = useRef<THREE.Group>(null);
  const roll = useRef<THREE.Group>(null);
  const yaw = useRef<THREE.Group>(null);
  const turned = useRef(0);
  const px = useRef(0);

  useFrame(({ camera, clock, pointer }, delta) => {
    if (!place.current || !pivot.current || !shift.current || !roll.current || !yaw.current) return;
    const { body, head, instant } = progress.current;
    const full = clamp01(1 - body - head);
    const away = clamp01((body + head) * 3.5);
    const still = instant || motionOff();
    const d = wrapOffset(index - rail.current.pos, count);
    const off = Math.abs(d);
    const near = clamp01(1 - off); // 1 di tengah, 0 di posisi tetangga
    const side = Math.sign(d);

    const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    // setengah lebar bidang pandang pada jarak gitar utama
    const half = camera.position.z * t * (camera as THREE.PerspectiveCamera).aspect;
    place.current.visible = off < 1.6 && (selected || (half >= 0.42 && away < 1));

    const z = BACK * (1 - near);
    // dikali karena letaknya lebih jauh dari kamera daripada gitar tengah
    const depth = (camera.position.z - z) / camera.position.z;
    const spread = Math.max(0.3, Math.min(0.95, half - 0.18));
    const x = side * (Math.min(off, 1) + Math.max(0, off - 1) * 1.4) * spread * depth;
    const push = selected ? 0 : away;
    place.current.position.set(x + side * push * 0.6, 0.04 * (1 - near), z);
    place.current.scale.setScalar(1 - push);

    // miring diagonal saat close-up, berporos di titik yang dilihat
    const ty = selected ? rail.current.ty : 0;
    pivot.current.position.y = ty;
    shift.current.position.y = -ty;
    if (selected) followSpin(pivot.current.quaternion, spin.current, delta, instant);
    else pivot.current.quaternion.slerp(UPRIGHT, 1 - Math.exp(-9 * delta));
    roll.current.rotation.z = selected ? lerp(0, -0.5, 0.38) * (1 - full) : -side * 0.07;

    if (!selected) turned.current = 0;
    else if (auto && !still && full === 1 && !spin.current.dragging) turned.current += delta * 0.8;
    px.current = damp(px.current, pointer.x * 0.2, 3, delta);
    const sway = still ? 0 : Math.sin(clock.elapsedTime * 0.45 + index);
    const idle = spin.current.touched || still || auto ? 0.35 : 0.35 + sway * 0.3 + px.current;
    yaw.current.rotation.y = selected
      ? lerp(idle, -0.55, 0.6 * (1 - full)) + turned.current * full
      : -side * 0.35 + sway * 0.12;
  });

  return (
    <group ref={place} visible={false}>
      <group ref={pivot}>
        <group ref={roll}>
          <group ref={yaw}>
            <group
              ref={shift}
              onClick={(e) => {
                if (e.delta <= 5 && place.current?.visible) onPick();
              }}
              onPointerOver={() => document.body.style.setProperty("cursor", selected ? "zoom-in" : "pointer")}
              onPointerOut={() => document.body.style.removeProperty("cursor")}
            >
              <Guitar cfg={cfg} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

function Arrow({ dir, label, onClick }: { dir: -1 | 1; label: string; onClick: () => void }) {
  return (
    <button type="button" className={`hero__arrow hero__arrow--${dir < 0 ? "prev" : "next"}`} aria-label={label} onClick={onClick}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={dir < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
      </svg>
    </button>
  );
}

export function HeroStage({
  items,
  turn,
  auto,
  onStep,
}: {
  items: HeroItem[];
  /** nomor langkah korsel; bisa negatif atau melewati jumlah alat */
  turn: number;
  auto: boolean;
  onStep: (by: number) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef<Progress>({ body: 0, head: 0, instant: false });
  const rail = useRef<Rail>({ pos: turn, ty: 0 });
  const trigger = useRef<ScrollTrigger | null>(null);
  const swipe = useRef<{ id: number; x: number } | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const { spin, bind } = useDragSpin();
  const count = items.length;
  const current = ((turn % count) + count) % count;
  const { product, cfg } = items[current];
  const spec = (k: string) => product.specs.find(([n]) => n === k)?.[1];
  const sentence = (...parts: (string | undefined)[]) => parts.filter(Boolean).map((p) => `${p}.`).join(" ");

  // gitar baru mulai dari posisi tegak
  useEffect(() => {
    resetSpin(spin.current);
  }, [current, spin]);

  useGSAP(
    () => {
      const el = stage.current!;
      const hero = el.closest<HTMLElement>(".hero")!;
      const frame = el.querySelector<HTMLElement>(".hero__frame")!;
      const view = el.querySelector<HTMLElement>(".hero__view")!;
      const copy = hero.querySelector<HTMLElement>(".hero__copy")!;
      const edges = Array.from(hero.querySelectorAll<HTMLElement>(".hero__pitch, .hero__picker"));
      const [body, head] = Array.from(el.querySelectorAll<HTMLElement>(".hero__note"));

      /** Perbesar bingkai 3D dari kolomnya sampai memenuhi layar, lalu atur teks. */
      const apply = () => {
        const { body: onBody, head: onHead } = progress.current;
        const k = clamp01(onBody + onHead);
        let x = 0;
        let y = 0;
        for (let n: HTMLElement | null = el; n && n !== hero; n = n.offsetParent as HTMLElement | null) {
          x += n.offsetLeft;
          y += n.offsetTop;
        }
        const header = document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 64;
        // bingkai membesar lebih cepat daripada zoom, supaya gitar tidak terpotong tepinya
        const wide = gsap.parseEase("sine.inOut")(clamp01(k * 1.6));
        const tall = clamp01(k * 4);
        gsap.set(frame, {
          left: lerp(0, -x, wide),
          top: lerp(0, header - y, tall),
          width: lerp(el.offsetWidth, hero.clientWidth, wide),
          height: lerp(el.offsetHeight, window.innerHeight - header, tall),
        });
        // Kanvas 3D menimpa isi hero yang terpaku, jadi di layar sempit
        // keterangan dan tombol diberi pita sendiri di bawah gitar.
        gsap.set(view, { bottom: hero.clientWidth < 1100 ? lerp(0, 200, k) : 0 });
        gsap.set(copy, { autoAlpha: 1 - clamp01(k * 2) });
        // isi di atas dan tepat di bawah panggung lebih cepat tertutup bingkai, jadi pudarnya didahulukan
        gsap.set(edges, { autoAlpha: 1 - clamp01(k * 4) });
        gsap.set(body, { autoAlpha: clamp01(onBody * 2.5 - 1.5) });
        gsap.set(head, { autoAlpha: clamp01(onHead * 2.5 - 1.5) });
        setZoomed(k > 0.5);
      };

      apply();
      const pin = {
        trigger: hero,
        start: "top top",
        end: "+=240%",
        pin: true,
        // bagian tur di bawahnya juga terpaku, jadi hero harus dihitung lebih dulu
        refreshPriority: 1,
        onRefresh: apply,
      };

      if (!motionOff()) {
        progress.current.instant = false;
        const tl = gsap.timeline({
          defaults: { ease: "sine.inOut" },
          onUpdate: apply,
          scrollTrigger: { ...pin, scrub: 0.6 },
        });
        // utuh -> badan -> kepala -> utuh lagi, lalu jeda sebentar sebelum lanjut
        tl.to(progress.current, { body: 1, duration: 0.28 }, 0)
          .to(progress.current, { body: 0, head: 1, duration: 0.22 }, 0.36)
          .to(progress.current, { head: 0, duration: 0.24 }, 0.66)
          .to({}, { duration: 0.1 }, 0.9);
        trigger.current = tl.scrollTrigger!;
      } else {
        // gerak dikurangi: posisi tetap berganti saat digulir, tanpa transisi
        progress.current.instant = true;
        trigger.current = ScrollTrigger.create({
          ...pin,
          onUpdate: (self) => {
            const at = self.progress;
            const body = at >= 0.05 && at < 0.42 ? 1 : 0;
            const head = at >= 0.42 && at < 0.78 ? 1 : 0;
            if (body === progress.current.body && head === progress.current.head) return;
            Object.assign(progress.current, { body, head });
            apply();
          },
        });
      }

      return () => {
        document.body.style.removeProperty("cursor");
      };
    },
    { scope: stage },
  );

  const toggle = () => {
    const st = trigger.current;
    if (!st) return;
    scrollToY(zoomed ? st.start : st.start + (st.end - st.start) * 0.31);
  };

  // geseran di gitar tengah memutarnya; geseran di sampingnya mengganti gitar
  const gesture = {
    ...bind,
    onPointerDown(e: PointerEvent<HTMLElement>) {
      const box = e.currentTarget.getBoundingClientRect();
      const fromCenter = Math.abs(e.clientX - box.left - box.width / 2);
      if (zoomed || fromCenter < Math.max(box.width * 0.14, 64)) bind.onPointerDown(e);
      else if (e.button === 0) swipe.current = { id: e.pointerId, x: e.clientX };
    },
    onPointerUp(e: PointerEvent<HTMLElement>) {
      const s = swipe.current;
      swipe.current = null;
      if (s && s.id === e.pointerId && Math.abs(e.clientX - s.x) > SWIPE) onStep(e.clientX < s.x ? 1 : -1);
      bind.onPointerUp(e);
    },
    onPointerCancel(e: PointerEvent<HTMLElement>) {
      swipe.current = null;
      bind.onPointerCancel(e);
    },
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (zoomed || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    onStep(e.key === "ArrowLeft" ? -1 : 1);
  };

  return (
    <div className="hero__stage" ref={stage} data-enter onKeyDown={onKeyDown}>
      <div className="hero__frame">
        <View className="spin hero__view" {...gesture}>
          <PerspectiveCamera makeDefault fov={FOV} position={[0, 0, 3]} near={0.05} />
          <StudioEnv />
          <Lights />
          <Rig cfg={cfg} turn={turn} progress={progress} spin={spin} rail={rail} />
          {items.map((item, i) => {
            const off = wrapOffset(i - current, count);
            // hanya yang di sekitar tengah yang dibuat
            if (Math.abs(off) > 2) return null;
            return (
              <Slot
                key={item.product.slug}
                cfg={item.cfg}
                index={i}
                count={count}
                selected={i === current}
                auto={auto}
                progress={progress}
                spin={spin}
                rail={rail}
                onPick={() => (i === current ? toggle() : onStep(Math.round(off)))}
              />
            );
          })}
          <EdgeFade
            fade={() => {
              // makin dekat bidikannya, makin lebar pudarnya
              const k = clamp01(progress.current.body + progress.current.head);
              return { top: lerp(10, 56, k), bottom: lerp(10, 110, k), side: lerp(48, 96, k) };
            }}
          />
        </View>
        {!zoomed && (
          <>
            <Arrow dir={-1} label="Gitar sebelumnya" onClick={() => onStep(-1)} />
            <Arrow dir={1} label="Gitar berikutnya" onClick={() => onStep(1)} />
          </>
        )}
        <div className="hero__note">
          <h2>Badan</h2>
          <p>{sentence(spec("Body") ?? spec("Top"), spec("Pickup"))}</p>
        </div>
        <div className="hero__note">
          <h2>Leher dan kepala</h2>
          <p>{sentence(spec("Leher"), spec("Fretboard"))}</p>
        </div>
        <button type="button" className="btn btn--ghost btn--sm hero__zoom" data-zoomed={zoomed || undefined} onClick={toggle}>
          {zoomed ? "Lihat utuh" : "Lihat dari dekat"}
        </button>
      </div>
    </div>
  );
}
