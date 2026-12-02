"use client";

import * as THREE from "three";
import { useEffect, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitImpl } from "three-stdlib";
import { gsap } from "@/lib/gsap";
import type { GuitarConfig } from "@/lib/catalog";
import { Guitar, guitarLayout } from "./Guitar";
import { Lights, StudioEnv, fitDist } from "./Scene";

export type ShotId = "full" | "body" | "neck" | "head";

const FOV = 30;

function shotPose(cfg: GuitarConfig, shot: ShotId, aspect: number) {
  const { nutY, centerY: c } = guitarLayout(cfg);
  switch (shot) {
    case "body":
      return { ty: -0.03 - c, dist: Math.max(0.72, 0.92 / Math.max(aspect, 0.45)) };
    case "neck":
      return { ty: (0.06 + nutY) / 2 - c, dist: 0.95 };
    case "head":
      return { ty: nutY + 0.07 - c, dist: 0.5 };
    default:
      return { ty: -0.09, dist: fitDist(cfg, FOV, aspect, 1.32) };
  }
}

function Rig({
  cfg,
  shot,
  ctrl,
  front,
}: {
  cfg: GuitarConfig;
  front?: boolean;
  shot: ShotId;
  ctrl: React.RefObject<OrbitImpl | null>;
}) {
  const { camera, size } = useThree();
  const first = useRef(true);
  const ready = size.width > 0 && size.height > 0;
  const aspect = ready ? size.width / size.height : 1;

  useEffect(() => {
    const c = ctrl.current;
    if (!c || !ready) return;
    const { ty, dist } = shotPose(cfg, shot, aspect);
    const target = new THREE.Vector3(0, ty, 0);
    const dir = camera.position.clone().sub(c.target);
    if (dir.lengthSq() < 1e-6 || front) dir.set(0, 0, 1);
    dir.normalize();
    const endPos = target.clone().add(dir.multiplyScalar(dist));
    if (first.current) {
      first.current = false;
      camera.position.copy(endPos);
      c.target.copy(target);
      c.update();
      return;
    }
    const tw = gsap.timeline({ defaults: { duration: 1.1, ease: "power3.inOut" } });
    tw.to(camera.position, { x: endPos.x, y: endPos.y, z: endPos.z }, 0);
    tw.to(
      c.target,
      { x: target.x, y: target.y, z: target.z, onUpdate: () => c.update() },
      0,
    );
    return () => {
      tw.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shot, cfg.kind, cfg.body, aspect > 1, front, ready]);

  return null;
}

export function Viewer({
  cfg,
  shot = "full",
  handlers,
  placing = false,
  autoRotate = false,
  front = false,
  zoom = true,
  className,
}: {
  zoom?: boolean;
  front?: boolean;
  cfg: GuitarConfig;
  shot?: ShotId;
  handlers?: {
    onBodyDown?: (x: number, y: number) => void;
    onBodyMove?: (x: number, y: number) => void;
    onBodyUp?: () => void;
  };
  placing?: boolean;
  autoRotate?: boolean;
  className?: string;
}) {
  const ctrl = useRef<OrbitImpl>(null);
  return (
    <Canvas
      className={className}
      dpr={[1, 2]}
      camera={{ fov: FOV, position: [0.6, 0, 3], near: 0.05, far: 30 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <StudioEnv />
      <Lights />
      <Rig cfg={cfg} shot={shot} ctrl={ctrl} front={front} />
      <Guitar cfg={cfg} handlers={handlers} />
      <OrbitControls
        ref={ctrl as never}
        makeDefault
        enabled={!placing}
        enablePan={false}
        enableZoom={zoom}
        enableDamping
        dampingFactor={0.08}
        minDistance={0.3}
        maxDistance={4}
        autoRotate={autoRotate}
        autoRotateSpeed={1.2}
        onStart={() => {
          if (ctrl.current) ctrl.current.autoRotate = false;
        }}
      />
    </Canvas>
  );
}
