"use client";

import * as THREE from "three";
import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import { Guitar, guitarLayout } from "@/components/guitar/Guitar";
import { EdgeFade } from "@/components/guitar/EdgeFade";
import { followSpin, resetSpin, useDragSpin, type Spin } from "@/components/guitar/useDragSpin";
import { Lights, StudioEnv } from "@/components/guitar/Scene";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { motionOff } from "@/lib/motion";
import type { GuitarConfig } from "@/lib/catalog";

export type Chapter = { title: string; text: string };

type Shot = { ty: number; dist: number; rot: number };

function shotsFor(cfg: GuitarConfig): Shot[] {
  const { bridgeY, nutY, centerY: c } = guitarLayout(cfg);
  const ac = cfg.body === "acoustic";
  return [
    { ty: -0.03 - c, dist: 0.98, rot: -0.35 },
    { ty: (0.06 + nutY) / 2 - c, dist: 1.02, rot: 0.45 },
    { ty: (ac ? 0.045 : bridgeY + 0.09) - c, dist: ac ? 0.8 : 0.58, rot: 0.55 },
    { ty: nutY + 0.07 - c, dist: 0.52, rot: -0.5 },
  ];
}

const TOUR_FADE = { top: 64, bottom: 96, side: 120 };

const smooth = (x: number) => x * x * (3 - 2 * x);

function TourScene({
  cfg,
  stage,
  spin,
}: {
  cfg: GuitarConfig;
  stage: { current: { t: number } };
  spin: React.RefObject<Spin>;
}) {
  const g = useRef<THREE.Group>(null);
  const scrollRot = useRef(0);
  const pivot = useRef<THREE.Group>(null);
  const shift = useRef<THREE.Group>(null);
  const last = useRef(0);
  const shots = shotsFor(cfg);
  useFrame(({ camera }, delta) => {
    const t = Math.min(stage.current.t, shots.length - 1.0001);
    const i = Math.floor(t);
    const k = smooth(t - i);
    const a = shots[i];
    const b = shots[i + 1] ?? a;
    const ty = a.ty + (b.ty - a.ty) * k;
    const dist = a.dist + (b.dist - a.dist) * k;
    const rot = a.rot + (b.rot - a.rot) * k;
    camera.position.set(0, ty, dist);
    camera.lookAt(0, ty, 0);
    // damp: kehalusan sama di layar 60 Hz maupun 144 Hz
    scrollRot.current = THREE.MathUtils.damp(scrollRot.current, rot, 5, delta);
    if (!g.current || !pivot.current || !shift.current) return;
    g.current.rotation.y = scrollRot.current;
    // pindah bagian lewat gulir: kembali tegak, karena bidikan mengandaikan gitar tegak
    if (Math.abs(stage.current.t - last.current) > 0.003) resetSpin(spin.current);
    last.current = stage.current.t;
    // berputar di titik yang sedang dilihat
    pivot.current.position.y = ty;
    shift.current.position.y = -ty;
    followSpin(pivot.current.quaternion, spin.current, delta);
  });
  return (
    <group ref={pivot}>
      <group ref={g}>
        <group ref={shift}>
          <Guitar cfg={cfg} />
        </group>
      </group>
    </group>
  );
}

export function Tour({
  cfg,
  chapters,
  heading,
}: {
  cfg: GuitarConfig;
  chapters: Chapter[];
  heading: string;
}) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef({ t: 0 });
  const [active, setActive] = useState(0);
  const { spin, bind } = useDragSpin();

  useGSAP(
    () => {
      const el = root.current!;
      if (!motionOff()) {
        const items = gsap.utils.toArray<HTMLElement>(".tour__chapter", el);
        gsap.set(items, { autoAlpha: 0, y: 28 });
        gsap.set(items[0], { autoAlpha: 1, y: 0 });
        const n = items.length;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: `+=${(n - 1) * 85}%`,
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
            onUpdate: (self) => {
              const idx = Math.round(self.progress * (n - 1));
              setActive((p) => (p === idx ? p : idx));
            },
          },
        });
        tl.to(stage.current, { t: n - 1, duration: n - 1 }, 0);
        items.forEach((item, i) => {
          if (i > 0)
            tl.to(item, { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" }, i - 0.35);
          if (i < n - 1)
            tl.to(item, { autoAlpha: 0, y: -28, duration: 0.3, ease: "power2.in" }, i + 0.1);
        });
        tl.to(".tour__bar-fill", { scaleX: 1, duration: n - 1 }, 0);
      } else {
        stage.current.t = 0;
        el.classList.add("tour--static");
      }
    },
    { scope: root },
  );

  void ScrollTrigger;

  return (
    <section className="tour" ref={root} aria-labelledby="tour-h">
      <div className="tour__inner wrap">
        <div className="tour__text">
          <h2 id="tour-h" className="tour__heading">{heading}</h2>
          <div className="tour__chapters">
            {chapters.map((c, i) => (
              <article className="tour__chapter" key={c.title} aria-current={active === i}>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </article>
            ))}
          </div>
          <div className="tour__bar" aria-hidden="true">
            <span className="tour__bar-fill" />
          </div>
        </div>
        <View className="spin tour__view" {...bind}>
          <PerspectiveCamera makeDefault fov={30} position={[0, 0, 1]} />
          <StudioEnv />
          <Lights />
          <TourScene cfg={cfg} stage={stage} spin={spin} />
          <EdgeFade fade={TOUR_FADE} />
        </View>
      </div>
    </section>
  );
}
