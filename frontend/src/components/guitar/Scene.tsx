"use client";

import * as THREE from "three";
import { useEffect, useRef, type ReactNode } from "react";
import { useMounted } from "@/lib/mounted";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  PerspectiveCamera,
  View,
} from "@react-three/drei";
import type { GuitarConfig } from "@/lib/catalog";
import { Guitar, guitarCenterY, guitarHeight } from "./Guitar";
import { EdgeFade } from "./EdgeFade";
import { followSpin, sideways, useDragSpin, type Spin } from "./useDragSpin";

export function StudioEnv() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={2.4} position={[0, 4, 3]} scale={[5, 2, 1]} />
      <Lightformer form="rect" intensity={1.5} position={[-4, 0.5, 2]} rotation-y={Math.PI / 2} scale={[4, 7, 1]} color="#ffd9b8" />
      <Lightformer form="rect" intensity={1.8} position={[4, 1, 2]} rotation-y={-Math.PI / 2} scale={[3, 7, 1]} color="#d6e3ff" />
      <Lightformer form="rect" intensity={1.1} position={[0, 0, -5]} scale={[16, 16, 1]} />
      <Lightformer form="rect" intensity={0.9} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[14, 14, 1]} />
      <Lightformer form="rect" intensity={0.8} position={[0, 0, 6]} scale={[14, 10, 1]} />
      <Lightformer form="ring" intensity={0.7} position={[0, -2, 3]} scale={3} />
    </Environment>
  );
}

export function fitDist(cfg: GuitarConfig, fov: number, aspect: number, pad = 1.1, lying = 0) {
  const t = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const h = guitarHeight(cfg) * pad;
  // saat rebah, panjang gitar yang menentukan lebar
  const w = Math.max(0.44 * pad, h * lying);
  return Math.max(h / (2 * t), w / (2 * t * Math.max(aspect, 0.2)));
}

/** Kanvas tetap satu halaman untuk semua View. */
export function ViewCanvas() {
  const ready = useMounted();
  if (!ready) return null;
  return (
    <Canvas
      className="view-canvas"
      eventSource={document.body}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <View.Port />
    </Canvas>
  );
}

export function Lights() {
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[2.5, 3, 4]} intensity={1.0} />
      <directionalLight position={[-3, 1, 2]} intensity={0.5} color="#ffd9b8" />
    </>
  );
}

type TurnProps = {
  cfg: GuitarConfig;
  children?: ReactNode;
  amp?: number;
  speed?: number;
  base?: number;
  /** nilai rotasi tambahan per frame (mis. dari scroll) */
  extra?: () => number;
  pointer?: boolean;
  spin: React.RefObject<Spin>;
};

/** Bungkus gitar: ayunan pelan di sumbu Y sampai digeser, lalu mengikuti geseran. */
export function Turn({ cfg, amp = 0.35, speed = 0.45, base = 0.25, extra, pointer, spin }: TurnProps) {
  const anchor = useRef<number | null>(null);
  const g = useRef<THREE.Group>(null);
  const free = useRef<THREE.Group>(null);
  const px = useRef(0);
  useEffect(() => {
    if (!pointer) return;
    const mv = (e: PointerEvent) => {
      px.current = (e.clientX / window.innerWidth - 0.5) * 2;
    };
    window.addEventListener("pointermove", mv);
    return () => window.removeEventListener("pointermove", mv);
  }, [pointer]);
  useFrame(({ clock }, delta) => {
    if (!g.current || !free.current) return;
    followSpin(free.current.quaternion, spin.current, delta);
    // setelah disentuh, ayunan berhenti di posisi saat itu supaya tidak melompat
    if (spin.current.touched) {
      anchor.current ??= g.current.rotation.y;
    } else anchor.current = null;
    const t = clock.elapsedTime;
    const target =
      anchor.current ??
      base + Math.sin(t * speed) * amp + (extra ? extra() : 0) + px.current * 0.35;
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, target, 5, delta);
  });
  return (
    <group ref={free}>
      <group ref={g}>
        <Guitar cfg={cfg} />
      </group>
    </group>
  );
}

export function GuitarView({
  cfg,
  className,
  fov = 30,
  amp,
  speed,
  base,
  extra,
  pointer,
  pad,
  yShift = 0,
}: {
  cfg: GuitarConfig;
  className?: string;
  fov?: number;
  amp?: number;
  speed?: number;
  base?: number;
  extra?: () => number;
  pointer?: boolean;
  pad?: number;
  yShift?: number;
}) {
  const { spin, bind } = useDragSpin();
  return (
    <View className={className ? `spin ${className}` : "spin"} {...bind}>
      <FitCamera cfg={cfg} fov={fov} pad={pad} yShift={yShift} spin={spin} />
      <EdgeFade />
      <StudioEnv />
      <Lights />
      <Turn cfg={cfg} amp={amp} speed={speed} base={base} extra={extra} pointer={pointer} spin={spin} />
    </View>
  );
}

function FitCamera({
  cfg,
  fov,
  pad,
  yShift,
  spin,
}: {
  cfg: GuitarConfig;
  fov: number;
  pad?: number;
  yShift: number;
  spin: React.RefObject<Spin>;
}) {
  return (
    <PerspectiveCamera
      makeDefault
      fov={fov}
      position={[0, yShift, 3]}
      onUpdate={(c) => c.lookAt(0, yShift, 0)}
    >
      <CamFit cfg={cfg} fov={fov} pad={pad} yShift={yShift} spin={spin} />
    </PerspectiveCamera>
  );
}

function CamFit({
  cfg,
  fov,
  pad,
  yShift,
  spin,
}: {
  cfg: GuitarConfig;
  fov: number;
  pad?: number;
  yShift: number;
  spin: React.RefObject<Spin>;
}) {
  const lying = useRef(0);
  useFrame(({ camera }, delta) => {
    const cam = camera as THREE.PerspectiveCamera;
    lying.current = THREE.MathUtils.damp(lying.current, sideways(spin.current.q), 6, delta);
    cam.position.set(0, yShift, fitDist(cfg, fov, cam.aspect, pad, lying.current));
    cam.lookAt(0, yShift, 0);
  });
  return null;
}

export { Canvas, guitarCenterY };
