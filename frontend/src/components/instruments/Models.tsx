"use client";

import * as THREE from "three";
import { useEffect, useMemo } from "react";
import { finishById } from "@/lib/catalog";
import type { InstrumentKind } from "@/lib/instruments";
import { burstTexture, woodTexture } from "@/lib/textures";

/** Ukuran kira-kira tiap model (sudah dipusatkan di 0,0,0) untuk mengatur kamera. */
export const FRAME: Record<InstrumentKind, { w: number; h: number; elev: number }> = {
  ukulele: { w: 0.5, h: 1.08, elev: 0.04 },
  keyboard: { w: 1.34, h: 0.8, elev: 0.75 },
  drum: { w: 1.5, h: 1.05, elev: 0.3 },
};

const CHROME = { color: "#d6d9dc", metalness: 1, roughness: 0.22 };

/** Bahan cat/kayu sesuai finish. `key` memaksa material baru saat tekstur ada/tiada. */
function Paint({ finish }: { finish: string }) {
  const f = finishById(finish);
  const map = useMemo(() => {
    if (f.type === "burst") return burstTexture(f.color, f.color2!);
    if (f.type === "wood") return woodTexture(f.color, 9, 0.09);
    return null;
  }, [f]);
  useEffect(() => () => map?.dispose(), [map]);
  return (
    <meshPhysicalMaterial
      key={map ? "map" : "solid"}
      color={map ? "#ffffff" : f.color}
      map={map}
      metalness={f.type === "metallic" ? 0.55 : 0}
      roughness={0.28}
      clearcoat={1}
      clearcoatRoughness={0.08}
    />
  );
}

/** Batang silinder dari titik a ke b (kaki dan tiang drum, senar). */
function Rod({ a, b, r, color = CHROME.color }: { a: [number, number, number]; b: [number, number, number]; r: number; color?: string }) {
  const [pos, quat, len] = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const l = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return [va.add(vb).multiplyScalar(0.5), q, l];
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[r, r, len, 10]} />
      <meshStandardMaterial color={color} metalness={0.9} roughness={0.3} />
    </mesh>
  );
}

function Ukulele({ finish }: { finish: string }) {
  const body = useMemo(() => {
    // setengah garis tepi, lalu dicerminkan
    const half: [number, number][] = [
      [0, -0.52], [0.13, -0.505], [0.2, -0.43], [0.215, -0.33], [0.18, -0.24],
      [0.125, -0.18], [0.14, -0.09], [0.15, 0], [0.11, 0.07], [0, 0.095],
    ];
    const pts = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y] as [number, number])];
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true);
    const shape = new THREE.Shape(curve.getPoints(160).map((v) => new THREE.Vector2(v.x, v.y)));
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.095, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3,
    });
    g.translate(0, 0, -0.0475);
    // UV tutup mengikuti kotak pembatas supaya tekstur tidak berulang
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 0.22) / 0.44, (uv.getY(i) + 0.52) / 0.62);
    return g;
  }, []);
  const face = 0.0475 + 0.008;

  return (
    <group position={[0, -0.005, 0]}>
      <mesh geometry={body}>
        <Paint finish={finish} />
      </mesh>
      <mesh position={[0, -0.155, face + 0.0005]}>
        <circleGeometry args={[0.058, 48]} />
        <meshStandardMaterial color="#0b0806" roughness={1} />
      </mesh>
      <mesh position={[0, -0.155, face + 0.001]}>
        <ringGeometry args={[0.063, 0.074, 48]} />
        <meshStandardMaterial color="#e8dcc0" roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.34, face + 0.008]}>
        <boxGeometry args={[0.15, 0.03, 0.016]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.5} />
      </mesh>
      {/* leher dan fretboard */}
      <mesh position={[0, 0.23, 0.042]}>
        <boxGeometry args={[0.062, 0.35, 0.03]} />
        <meshStandardMaterial color="#b98a52" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.17, 0.062]}>
        <boxGeometry args={[0.058, 0.47, 0.01]} />
        <meshStandardMaterial color="#2c1a10" roughness={0.55} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[0, 0.405 - 0.72 * (1 - 2 ** (-(i + 1) / 12)), 0.068]}>
          <boxGeometry args={[0.058, 0.0035, 0.003]} />
          <meshStandardMaterial {...CHROME} />
        </mesh>
      ))}
      {/* kepala dan tuner */}
      <mesh position={[0, 0.48, 0.042]}>
        <boxGeometry args={[0.092, 0.145, 0.022]} />
        <meshStandardMaterial color="#b98a52" roughness={0.45} />
      </mesh>
      {[-1, 1].flatMap((side) =>
        [0.455, 0.515].map((y) => (
          <group key={`${side}${y}`}>
            <Rod a={[side * 0.046, y, 0.042]} b={[side * 0.07, y, 0.042]} r={0.005} />
            <mesh position={[side * 0.08, y, 0.042]}>
              <boxGeometry args={[0.022, 0.032, 0.012]} />
              <meshStandardMaterial color="#efe8d8" roughness={0.4} />
            </mesh>
          </group>
        )),
      )}
      {[-0.021, -0.007, 0.007, 0.021].map((x) => (
        <Rod key={x} a={[x * 1.4, -0.34, face + 0.019]} b={[x, 0.41, 0.072]} r={0.0011} color="#e9e4d8" />
      ))}
    </group>
  );
}

function Keyboard({ finish }: { finish: string }) {
  const WHITE = 29; // empat oktaf + C
  const kw = 1.16 / WHITE;
  const left = -0.58;
  return (
    <group>
      <mesh position={[0, -0.04, 0]}>
        <boxGeometry args={[1.3, 0.07, 0.44]} />
        <Paint finish={finish} />
      </mesh>
      {/* panel kontrol */}
      <mesh position={[0, 0.003, -0.125]}>
        <boxGeometry args={[1.22, 0.016, 0.14]} />
        <meshStandardMaterial color="#17161a" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.016, -0.125]}>
        <boxGeometry args={[0.2, 0.01, 0.085]} />
        <meshStandardMaterial color="#0d2a2e" emissive="#2f8f93" emissiveIntensity={0.5} roughness={0.2} />
      </mesh>
      {[-0.5, -0.41, -0.32, -0.23, 0.23, 0.32].map((x) => (
        <mesh key={x} position={[x, 0.032, -0.125]}>
          <cylinderGeometry args={[0.022, 0.025, 0.04, 24]} />
          <meshStandardMaterial {...CHROME} />
        </mesh>
      ))}
      {[0.4, 0.44, 0.48, 0.52].flatMap((x) =>
        [-0.145, -0.105].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.016, z]}>
            <boxGeometry args={[0.028, 0.01, 0.026]} />
            <meshStandardMaterial color="#ee6a3c" roughness={0.5} />
          </mesh>
        )),
      )}
      {/* tuts */}
      {Array.from({ length: WHITE }, (_, i) => (
        <mesh key={i} position={[left + kw * (i + 0.5), 0.006, 0.085]}>
          <boxGeometry args={[kw - 0.003, 0.022, 0.24]} />
          <meshStandardMaterial color="#f4efe4" roughness={0.3} />
        </mesh>
      ))}
      {Array.from({ length: WHITE - 1 }, (_, i) =>
        [0, 1, 3, 4, 5].includes(i % 7) ? (
          <mesh key={i} position={[left + kw * (i + 1), 0.028, 0.037]}>
            <boxGeometry args={[kw * 0.58, 0.026, 0.145]} />
            <meshStandardMaterial color="#121113" roughness={0.35} />
          </mesh>
        ) : null,
      )}
    </group>
  );
}

function Drum({ r, d, finish }: { r: number; d: number; finish: string }) {
  return (
    <group>
      <mesh>
        <cylinderGeometry args={[r, r, d, 48, 1, true]} />
        <Paint finish={finish} />
      </mesh>
      {[1, -1].map((side) => (
        <group key={side} position={[0, (side * d) / 2, 0]}>
          <mesh rotation={[(-side * Math.PI) / 2, 0, 0]}>
            <circleGeometry args={[r, 48]} />
            <meshStandardMaterial color="#efe9db" roughness={0.65} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.009, 10, 56]} />
            <meshStandardMaterial {...CHROME} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * (r + 0.006), 0, Math.sin(a) * (r + 0.006)]} rotation={[0, -a, 0]}>
            <boxGeometry args={[0.012, Math.min(0.09, d * 0.55), 0.018]} />
            <meshStandardMaterial {...CHROME} />
          </mesh>
        );
      })}
    </group>
  );
}

function Cymbal({ at, r, tilt = 0 }: { at: [number, number, number]; r: number; tilt?: number }) {
  const [x, y, z] = at;
  return (
    <group>
      <Rod a={[x, -0.48, z]} b={[x, y, z]} r={0.008} />
      {[0, 2.1, 4.2].map((a) => (
        <Rod key={a} a={[x, -0.36, z]} b={[x + Math.cos(a) * 0.11, -0.48, z + Math.sin(a) * 0.11]} r={0.006} />
      ))}
      <group position={at} rotation={[tilt, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[r * 0.18, r, 0.022, 48]} />
          <meshStandardMaterial color="#d3a94a" metalness={1} roughness={0.32} />
        </mesh>
      </group>
    </group>
  );
}

function DrumKit({ finish }: { finish: string }) {
  return (
    <group position={[0, -0.02, 0]}>
      {/* bass drum rebah menghadap depan */}
      <group position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <Drum r={0.27} d={0.28} finish={finish} />
      </group>
      {/* dua tom di atas bass drum */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Rod a={[s * 0.06, 0.04, -0.02]} b={[s * 0.15, 0.1, 0]} r={0.009} />
          <group position={[s * 0.155, 0.17, 0.01]} rotation={[0.28, 0, -s * 0.12]}>
            <Drum r={0.13} d={0.13} finish={finish} />
          </group>
        </group>
      ))}
      {/* snare */}
      <group position={[-0.42, -0.1, 0.16]}>
        <Drum r={0.15} d={0.1} finish={finish} />
      </group>
      <Rod a={[-0.42, -0.48, 0.16]} b={[-0.42, -0.15, 0.16]} r={0.01} />
      {[0, 2.1, 4.2].map((a) => (
        <Rod key={a} a={[-0.42, -0.36, 0.16]} b={[-0.42 + Math.cos(a) * 0.12, -0.48, 0.16 + Math.sin(a) * 0.12]} r={0.006} />
      ))}
      {/* floor tom */}
      <group position={[0.46, -0.18, 0.13]}>
        <Drum r={0.17} d={0.26} finish={finish} />
      </group>
      {[0.5, 2.6, 4.7].map((a) => (
        <Rod key={a} a={[0.46 + Math.cos(a) * 0.17, -0.12, 0.13 + Math.sin(a) * 0.17]} b={[0.46 + Math.cos(a) * 0.2, -0.48, 0.13 + Math.sin(a) * 0.2]} r={0.008} />
      ))}
      <Cymbal at={[-0.56, 0.24, -0.1]} r={0.19} tilt={0.22} />
      <Cymbal at={[0.55, 0.3, -0.12]} r={0.22} tilt={0.22} />
      <Cymbal at={[-0.66, 0.04, 0.12]} r={0.12} />
    </group>
  );
}

export function InstrumentModel({ kind, finish }: { kind: InstrumentKind; finish: string }) {
  if (kind === "ukulele") return <Ukulele finish={finish} />;
  if (kind === "keyboard") return <Keyboard finish={finish} />;
  return <DrumKit finish={finish} />;
}
