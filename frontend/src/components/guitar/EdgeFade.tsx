"use client";

import * as THREE from "three";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";

/** Lebar pudar dalam piksel. */
export type Fade = { top: number; bottom: number; side: number };

const SOFT: Fade = { top: 14, bottom: 14, side: 14 };

/**
 * Tiap View adalah kotak, jadi model yang melewati tepinya terpotong garis lurus.
 * Lapisan ini menghapus piksel sedikit demi sedikit ke arah tepi, sehingga latar
 * halaman (termasuk gradasinya) tembus tanpa garis.
 */
export function EdgeFade({ fade }: { fade?: Fade | (() => Fade) }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { size: { value: new THREE.Vector2(1, 1) }, fade: { value: new THREE.Vector3() } },
        vertexShader: `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
        fragmentShader: `
          uniform vec2 size;
          uniform vec3 fade; // atas, bawah, samping
          varying vec2 vUv;
          void main() {
            vec2 px = vUv * size;
            float keep = smoothstep(0.0, fade.x, size.y - px.y)
              * smoothstep(0.0, fade.y, px.y)
              * smoothstep(0.0, fade.z, min(px.x, size.x - px.x));
            gl_FragColor = vec4(0.0, 0.0, 0.0, keep);
          }`,
        // hasil = yang sudah tergambar x keep (warna dan alpha)
        blending: THREE.CustomBlending,
        blendSrc: THREE.ZeroFactor,
        blendDst: THREE.SrcAlphaFactor,
        blendSrcAlpha: THREE.ZeroFactor,
        blendDstAlpha: THREE.SrcAlphaFactor,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    [],
  );

  useFrame(({ size }) => {
    const f = typeof fade === "function" ? fade() : (fade ?? SOFT);
    material.uniforms.size.value.set(size.width, size.height);
    // di layar sempit pudarnya ikut menyempit
    material.uniforms.fade.value.set(f.top, f.bottom, Math.min(f.side, size.width * 0.1));
  });

  return (
    <mesh material={material} frustumCulled={false} renderOrder={999} raycast={() => null}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}
