"use client";

import * as THREE from "three";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import { Lights, StudioEnv } from "@/components/guitar/Scene";
import { EdgeFade } from "@/components/guitar/EdgeFade";
import { followSpin, sideways, useDragSpin, type Spin } from "@/components/guitar/useDragSpin";
import type { InstrumentKind } from "@/lib/instruments";
import { motionOff } from "@/lib/motion";
import { FRAME, InstrumentModel } from "./Models";

const FOV = 30;

function Scene({
  kind,
  finish,
  spin,
}: {
  kind: InstrumentKind;
  finish: string;
  spin: React.RefObject<Spin>;
}) {
  const g = useRef<THREE.Group>(null);
  const free = useRef<THREE.Group>(null);
  const anchor = useRef<number | null>(null);
  const lying = useRef(0);

  useFrame(({ camera, clock }, delta) => {
    const { w, h, elev } = FRAME[kind];
    const aspect = (camera as THREE.PerspectiveCamera).aspect;
    const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    lying.current = THREE.MathUtils.damp(lying.current, sideways(spin.current.q), 6, delta);
    const wide = Math.max(w, h * lying.current);
    const dist = Math.max(h / (2 * t), wide / (2 * t * Math.max(aspect, 0.3))) * 1.12;
    camera.position.set(0, Math.sin(elev) * dist, Math.cos(elev) * dist);
    camera.lookAt(0, 0, 0);

    if (!g.current || !free.current) return;
    followSpin(free.current.quaternion, spin.current, delta);
    if (spin.current.touched) anchor.current ??= g.current.rotation.y;
    else anchor.current = null;
    const idle = motionOff() ? 0.3 : 0.3 + Math.sin(clock.elapsedTime * 0.45) * 0.28;
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, anchor.current ?? idle, 5, delta);
  });

  return (
    <group ref={free}>
      <group ref={g}>
        <InstrumentModel kind={kind} finish={finish} />
      </group>
    </group>
  );
}

export function InstrumentView({
  kind,
  finish,
  className,
}: {
  kind: InstrumentKind;
  finish: string;
  className?: string;
}) {
  const { spin, bind } = useDragSpin();
  return (
    <View className={className ? `spin ${className}` : "spin"} {...bind}>
      <PerspectiveCamera makeDefault fov={FOV} position={[0, 0, 3]} />
      <StudioEnv />
      <Lights />
      <Scene kind={kind} finish={finish} spin={spin} />
      <EdgeFade />
    </View>
  );
}
