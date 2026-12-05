"use client";

import * as THREE from "three";
import { useRef, useState } from "react";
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

const FOV = 30;
const BACK = -0.7;
const lerp = THREE.MathUtils.lerp;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/**
 * Alat lain di belakang gitar utama supaya panggungnya terisi. Menepi dan mengecil
 * begitu close-up dimulai, dan disembunyikan bila bingkainya terlalu sempit.
 */
function Companion({
  cfg,
  side,
  size,
  progress,
}: {
  cfg: GuitarConfig;
  side: 1 | -1;
  size: number;
  progress: React.RefObject<Progress>;
}) {
  const g = useRef<THREE.Group>(null);

  useFrame(({ camera, clock }) => {
    if (!g.current) return;
    const { body, head, instant } = progress.current;
    const away = clamp01((body + head) * 3.5);
    const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    // setengah lebar bidang pandang pada jarak gitar utama
    const half = camera.position.z * t * (camera as THREE.PerspectiveCamera).aspect;
    g.current.visible = half >= 0.46 && away < 1;
    // dikali karena letaknya lebih jauh dari kamera daripada gitar utama
    const depth = (camera.position.z - BACK) / camera.position.z;
    const x = Math.min(0.42, half - 0.15) + away * 0.6;
    const sway = instant || motionOff() ? 0 : Math.sin(clock.elapsedTime * 0.45 + side * 2) * 0.12;
    // sedikit lebih tinggi, agar tidak tertimpa tombol di sudut bawah
    g.current.position.set(side * x * depth, 0.05, BACK);
    g.current.rotation.set(0, -side * 0.35 + sway, -side * 0.07);
    g.current.scale.setScalar(size * (1 - away));
  });

  return (
    <group ref={g} visible={false}>
      <Guitar cfg={cfg} />
    </group>
  );
}

function Scene({
  cfg,
  progress,
  spin,
  onPick,
}: {
  cfg: GuitarConfig;
  progress: React.RefObject<Progress>;
  spin: React.RefObject<Spin>;
  onPick: () => void;
}) {
  const roll = useRef<THREE.Group>(null);
  const yaw = useRef<THREE.Group>(null);
  const shift = useRef<THREE.Group>(null);
  const sweep = useRef<THREE.DirectionalLight>(null);
  const px = useRef(0);
  const pivot = useRef<THREE.Group>(null);
  const last = useRef(0);
  const lying = useRef(0);
  const { bridgeY, nutY, centerY } = guitarLayout(cfg);

  useFrame(({ camera, clock, pointer }, delta) => {
    if (!pivot.current || !roll.current || !yaw.current || !shift.current) return;
    const { body, head, instant } = progress.current;
    const full = clamp01(1 - body - head);
    const zoom = 1 - full;
    // menggulir ke bidikan lain mengembalikan gitar tegak
    const at = body + head * 2;
    if (Math.abs(at - last.current) > 0.003) resetSpin(spin.current);
    last.current = at;
    lying.current = THREE.MathUtils.damp(lying.current, sideways(spin.current.q), 6, delta);
    const mix = (a: number, b: number, c: number) => a * full + b * body + c * head;

    const aspect = (camera as THREE.PerspectiveCamera).aspect;
    // layar sempit butuh jarak lebih jauh agar lebar gitar tetap muat
    const close = Math.max(0.64, 0.55 / Math.max(aspect, 0.4));
    const ty = mix(0, bridgeY + 0.09 - centerY, nutY + 0.02 - centerY);
    const dist = mix(fitDist(cfg, FOV, aspect, 1.04, lying.current), close, close * 0.94);
    camera.position.set(0, ty, dist);
    camera.lookAt(0, ty, 0);

    // miring diagonal saat close-up, berporos di titik yang dilihat
    pivot.current.position.y = ty;
    followSpin(pivot.current.quaternion, spin.current, delta, instant);
    shift.current.position.y = -ty;
    roll.current.rotation.z = mix(0, -0.5, 0.38);

    px.current = THREE.MathUtils.damp(px.current, pointer.x * 0.2, 3, delta);
    const idle = spin.current.touched || instant ? 0.35 : 0.35 + Math.sin(clock.elapsedTime * 0.45) * 0.3 + px.current;
    yaw.current.rotation.y = mix(idle, -0.55, 0.6);

    // lampu menyapu: kilau bergerak di permukaan selagi digulir
    if (sweep.current) {
      sweep.current.position.set(mix(-3.5, 0, 3.5), 1.2, 1.4);
      sweep.current.intensity = zoom * 1.8;
    }
  });

  return (
    <>
      <directionalLight ref={sweep} color="#ffb27a" intensity={0} />
      <group ref={pivot}>
        <group ref={roll}>
          <group ref={yaw}>
            <group
              ref={shift}
              onClick={(e) => {
                if (e.delta <= 5) onPick();
              }}
              onPointerOver={() => document.body.style.setProperty("cursor", "zoom-in")}
              onPointerOut={() => document.body.style.removeProperty("cursor")}
            >
              <Guitar cfg={cfg} />
            </group>
          </group>
        </group>
      </group>
    </>
  );
}

export function HeroStage({
  cfg,
  product,
  left,
  right,
}: {
  cfg: GuitarConfig;
  product: Product;
  left: GuitarConfig;
  right: GuitarConfig;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef<Progress>({ body: 0, head: 0, instant: false });
  const trigger = useRef<ScrollTrigger | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const { spin, bind } = useDragSpin();
  const spec = (k: string) => product.specs.find(([n]) => n === k)?.[1];

  useGSAP(
    () => {
      const el = stage.current!;
      const hero = el.closest<HTMLElement>(".hero")!;
      const frame = el.querySelector<HTMLElement>(".hero__frame")!;
      const view = el.querySelector<HTMLElement>(".hero__view")!;
      const copy = hero.querySelector<HTMLElement>(".hero__copy")!;
      const edges = Array.from(hero.querySelectorAll<HTMLElement>(".hero__pitch, .hero__rail"));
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
        gsap.set(view, { bottom: hero.clientWidth < 1100 ? lerp(56, 200, k) : 0 });
        gsap.set(copy, { autoAlpha: 1 - clamp01(k * 2) });
        // ajakan di atas dan deretan di bawah lebih cepat tertutup bingkai, jadi pudarnya didahulukan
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

  return (
    <div className="hero__stage" ref={stage} data-enter>
      <div className="hero__frame">
        <View className="spin hero__view" {...bind}>
          <PerspectiveCamera makeDefault fov={FOV} position={[0, 0, 3]} near={0.05} />
          <StudioEnv />
          <Lights />
          <Scene cfg={cfg} progress={progress} spin={spin} onPick={toggle} />
          <Companion cfg={left} side={-1} size={1.02} progress={progress} />
          <Companion cfg={right} side={1} size={0.94} progress={progress} />
          <EdgeFade
            fade={() => {
              // makin dekat bidikannya, makin lebar pudarnya
              const k = clamp01(progress.current.body + progress.current.head);
              return { top: lerp(14, 56, k), bottom: lerp(14, 110, k), side: lerp(14, 96, k) };
            }}
          />
        </View>
        <div className="hero__note">
          <h2>Badan</h2>
          <p>
            {spec("Body")}. {spec("Pickup")}.
          </p>
        </div>
        <div className="hero__note">
          <h2>Leher dan kepala</h2>
          <p>
            {spec("Leher")}. {spec("Fretboard")}.
          </p>
        </div>
        <button type="button" className="btn btn--ghost btn--sm hero__zoom" data-zoomed={zoomed || undefined} onClick={toggle}>
          {zoomed ? "Lihat utuh" : "Lihat dari dekat"}
        </button>
      </div>
    </div>
  );
}
