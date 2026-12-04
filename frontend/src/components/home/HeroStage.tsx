"use client";

import * as THREE from "three";
import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import { Guitar, guitarLayout } from "@/components/guitar/Guitar";
import { Lights, StudioEnv, fitDist } from "@/components/guitar/Scene";
import { useDragSpin, type Spin } from "@/components/guitar/useDragSpin";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import type { GuitarConfig, Product } from "@/lib/catalog";

/** 0 = utuh, 1 = close-up badan, 2 = close-up kepala. */
type Progress = { p: number; instant: boolean };

const FOV = 30;
const lerp = THREE.MathUtils.lerp;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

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
  const dragged = useRef(0);
  const { bridgeY, nutY, centerY } = guitarLayout(cfg);

  useFrame(({ camera, clock, pointer }) => {
    if (!roll.current || !yaw.current || !shift.current) return;
    const { p, instant } = progress.current;
    const zoom = clamp01(p); // utuh -> badan
    const next = clamp01(p - 1); // badan -> kepala

    const aspect = (camera as THREE.PerspectiveCamera).aspect;
    // layar sempit butuh jarak lebih jauh agar lebar gitar tetap muat
    const close = Math.max(0.64, 0.55 / Math.max(aspect, 0.4));
    const ty = lerp(lerp(0, bridgeY + 0.09 - centerY, zoom), nutY + 0.02 - centerY, next);
    const dist = lerp(lerp(fitDist(cfg, FOV, aspect, 1.04), close, zoom), close * 0.94, next);
    camera.position.set(0, ty, dist);
    camera.lookAt(0, ty, 0);

    // miring diagonal saat close-up, berporos di titik yang dilihat
    roll.current.position.y = ty;
    shift.current.position.y = -ty;
    roll.current.rotation.z = lerp(lerp(0, -0.5, zoom), 0.38, next);

    px.current = lerp(px.current, pointer.x * 0.2, 0.05);
    dragged.current = lerp(dragged.current, spin.current.angle, instant ? 1 : 0.35);
    const idle = spin.current.touched || instant ? 0.35 : 0.35 + Math.sin(clock.elapsedTime * 0.45) * 0.3 + px.current;
    yaw.current.rotation.y = lerp(lerp(idle, -0.55, zoom), 0.6, next) + dragged.current;

    // lampu menyapu: kilau bergerak di permukaan selagi digulir
    if (sweep.current) {
      sweep.current.position.set(lerp(-3.5, 3.5, p / 2), 1.2, 1.4);
      sweep.current.intensity = zoom * 1.8;
    }
  });

  return (
    <>
      <directionalLight ref={sweep} color="#ffb27a" intensity={0} />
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
    </>
  );
}

export function HeroStage({ cfg, product }: { cfg: GuitarConfig; product: Product }) {
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef<Progress>({ p: 0, instant: false });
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
      const [body, head] = Array.from(el.querySelectorAll<HTMLElement>(".hero__note"));

      /** Perbesar bingkai 3D dari kolomnya sampai memenuhi layar, lalu atur teks. */
      const apply = () => {
        const { p } = progress.current;
        const k = gsap.parseEase("power2.inOut")(clamp01(p));
        let x = 0;
        let y = 0;
        for (let n: HTMLElement | null = el; n && n !== hero; n = n.offsetParent as HTMLElement | null) {
          x += n.offsetLeft;
          y += n.offsetTop;
        }
        const header = document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 64;
        gsap.set(frame, {
          left: lerp(0, -x, k),
          top: lerp(0, header - y, k),
          width: lerp(el.offsetWidth, hero.clientWidth, k),
          height: lerp(el.offsetHeight, window.innerHeight - header, k),
        });
        // Kanvas 3D menimpa isi hero yang terpaku, jadi di layar sempit
        // keterangan dan tombol diberi pita sendiri di bawah gitar.
        gsap.set(view, { bottom: hero.clientWidth < 1100 ? lerp(56, 200, k) : 0 });
        gsap.set(copy, { autoAlpha: 1 - clamp01(p * 2) });
        gsap.set(body, { autoAlpha: clamp01(1 - Math.abs(p - 1) * 2.5) });
        gsap.set(head, { autoAlpha: clamp01(1 - Math.abs(p - 2) * 2.5) });
        setZoomed(p > 0.5);
      };

      apply();
      const mm = gsap.matchMedia();
      const pin = {
        trigger: hero,
        start: "top top",
        end: "+=160%",
        pin: true,
        // bagian tur di bawahnya juga terpaku, jadi hero harus dihitung lebih dulu
        refreshPriority: 1,
        onRefresh: apply,
      };

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        progress.current.instant = false;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate: apply,
          scrollTrigger: { ...pin, scrub: 0.6 },
        });
        tl.to(progress.current, { p: 1, duration: 0.4 }, 0)
          .to(progress.current, { p: 2, duration: 0.3 }, 0.55)
          .to({}, { duration: 0.15 }, 0.85);
        trigger.current = tl.scrollTrigger!;
      });

      // gerak dikurangi: posisi tetap berganti saat digulir, tanpa transisi
      mm.add("(prefers-reduced-motion: reduce)", () => {
        progress.current.instant = true;
        trigger.current = ScrollTrigger.create({
          ...pin,
          onUpdate: (self) => {
            const p = self.progress < 0.08 ? 0 : self.progress < 0.55 ? 1 : 2;
            if (p === progress.current.p) return;
            progress.current.p = p;
            apply();
          },
        });
      });

      return () => {
        mm.revert();
        document.body.style.removeProperty("cursor");
      };
    },
    { scope: stage },
  );

  const toggle = () => {
    const st = trigger.current;
    if (!st) return;
    window.scrollTo({ top: zoomed ? st.start : st.start + (st.end - st.start) * 0.45 });
  };

  return (
    <div className="hero__stage" ref={stage} data-enter>
      <div className="hero__frame">
        <View className="spin hero__view" {...bind}>
          <PerspectiveCamera makeDefault fov={FOV} position={[0, 0, 3]} near={0.05} />
          <StudioEnv />
          <Lights />
          <Scene cfg={cfg} progress={progress} spin={spin} onPick={toggle} />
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
