"use client";

import * as THREE from "three";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import { Lights, StudioEnv } from "@/components/guitar/Scene";
import { useDragSpin, type Spin } from "@/components/guitar/useDragSpin";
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
  const anchor = useRef<number | null>(null);

  useFrame(({ camera, clock }, delta) => {
    const { w, h, elev } = FRAME[kind];
    const aspect = (camera as THREE.PerspectiveCamera).aspect;
    const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const dist = Math.max(h / (2 * t), w / (2 * t * Math.max(aspect, 0.3))) * 1.12;
    camera.position.set(0, Math.sin(elev) * dist, Math.cos(elev) * dist);
    camera.lookAt(0, 0, 0);

    if (!g.current) return;
    const { angle, touched } = spin.current;
    if (touched) anchor.current ??= g.current.rotation.y;
    const idle = motionOff() ? 0.3 : 0.3 + Math.sin(clock.elapsedTime * 0.45) * 0.28;
    const target = touched ? anchor.current! + angle : idle;
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, target, touched ? 9 : 5, delta);
  });

  return (
    <group ref={g}>
      <InstrumentModel kind={kind} finish={finish} />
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
    </View>
  );
}
