"use client";

import * as THREE from "three";
import { useEffect, useMemo } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { Decal } from "@react-three/drei";
import {
  COVER_OPTIONS,
  FRETBOARD_OPTIONS,
  GUARD_OPTIONS,
  NECK_OPTIONS,
  STRING_OPTIONS,
  finishById,
  type BodyId,
  type GuitarConfig,
} from "@/lib/catalog";
import {
  burstTexture,
  stickerTexture,
  tortoiseTexture,
  woodTexture,
} from "@/lib/textures";

type P = [number, number];

type BodyDef = {
  right: P[];
  left?: P[];
  depth: number;
  bridgeY: number;
  neckStartY: number;
  neckOffset: number;
  nutZ: number;
  saddleZ: number;
  knobs: P[];
  scale: number;
};

/** Titik dari bawah ke atas; sisi kiri dicerminkan jika tidak diberikan. */
const BODIES: Record<BodyId, BodyDef> = {
  contour: {
    right: [
      [0, -0.265], [0.085, -0.255], [0.148, -0.215], [0.172, -0.13], [0.158, -0.055],
      [0.118, -0.008], [0.122, 0.05], [0.15, 0.1], [0.165, 0.17], [0.145, 0.2],
      [0.075, 0.185], [0, 0.2],
    ],
    left: [
      [-0.085, -0.255], [-0.148, -0.215], [-0.172, -0.13], [-0.158, -0.055],
      [-0.12, -0.005], [-0.128, 0.06], [-0.158, 0.12], [-0.175, 0.2], [-0.148, 0.232],
      [-0.075, 0.19],
    ],
    depth: 0.045, bridgeY: -0.12, neckStartY: 0.02, neckOffset: -0.016,
    nutZ: 0.0185, saddleZ: 0.0235, scale: 0.648,
    knobs: [[0.05, -0.2], [0.09, -0.18], [0.125, -0.155]],
  },
  singlecut: {
    right: [
      [0, -0.25], [0.09, -0.245], [0.155, -0.205], [0.178, -0.12], [0.165, -0.04],
      [0.14, 0.02], [0.148, 0.08], [0.13, 0.14], [0.09, 0.19], [0.04, 0.2], [0, 0.2],
    ],
    left: [
      [-0.09, -0.245], [-0.155, -0.205], [-0.178, -0.12], [-0.165, -0.04],
      [-0.14, 0.015], [-0.158, 0.08], [-0.17, 0.14], [-0.135, 0.19], [-0.07, 0.205],
    ],
    depth: 0.05, bridgeY: -0.12, neckStartY: 0.02, neckOffset: -0.016,
    nutZ: 0.0185, saddleZ: 0.0235, scale: 0.63,
    knobs: [[0.07, -0.205], [0.115, -0.185], [0.075, -0.15], [0.12, -0.13]],
  },
  offset: {
    right: [
      [0, -0.265], [0.1, -0.255], [0.168, -0.2], [0.182, -0.11], [0.158, -0.04],
      [0.1, 0.0], [0.115, 0.06], [0.16, 0.11], [0.162, 0.175], [0.12, 0.205],
      [0.055, 0.19], [0, 0.2],
    ],
    left: [
      [-0.12, -0.262], [-0.172, -0.2], [-0.172, -0.13], [-0.14, -0.07],
      [-0.105, -0.015], [-0.128, 0.05], [-0.16, 0.1], [-0.17, 0.17], [-0.13, 0.205],
      [-0.06, 0.188],
    ],
    depth: 0.045, bridgeY: -0.12, neckStartY: 0.02, neckOffset: -0.016,
    nutZ: 0.0185, saddleZ: 0.0235, scale: 0.648,
    knobs: [[0.06, -0.205], [0.1, -0.19], [0.14, -0.165]],
  },
  acoustic: {
    right: [
      [0, -0.28], [0.12, -0.27], [0.19, -0.21], [0.2, -0.13], [0.17, -0.06],
      [0.133, -0.012], [0.143, 0.05], [0.152, 0.12], [0.118, 0.18], [0.05, 0.2], [0, 0.2],
    ],
    depth: 0.1, bridgeY: -0.14, neckStartY: 0.18, neckOffset: -0.026,
    nutZ: 0.0085, saddleZ: 0.0155, scale: 0.645, knobs: [],
  },
};

export const bodyOutline = (id: BodyId): THREE.Vector2[] => {
  const d = BODIES[id];
  const left = d.left ?? d.right.slice(1, -1).map(([x, y]) => [-x, y] as P);
  const pts = [...d.right, ...left.slice().reverse()];
  const curve = new THREE.CatmullRomCurve3(
    pts.map(([x, y]) => new THREE.Vector3(x, y, 0)),
    true,
    "centripetal",
  );
  return curve.getPoints(220).map((p) => new THREE.Vector2(p.x, p.y));
};

const BEVEL = 0.004;

function useBodyGeometry(id: BodyId) {
  return useMemo(() => {
    const d = BODIES[id];
    const shape = new THREE.Shape(bodyOutline(id));
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: d.depth,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL,
      bevelSegments: 3,
      curveSegments: 1,
    });
    geo.translate(0, 0, -d.depth / 2);
    geo.computeBoundingBox();
    return geo;
  }, [id]);
}

/** Bidang datar setipis kulit di atas pickguard; stiker diproyeksikan ke sini. */
function useCarrierGeometry(id: BodyId) {
  return useMemo(() => new THREE.ShapeGeometry(new THREE.Shape(bodyOutline(id))), [id]);
}

function useGuardGeometry(id: BodyId) {
  return useMemo(() => {
    const pts = bodyOutline(id).map((p) => new THREE.Vector2(p.x * 0.78, p.y * 0.44 - 0.033));
    const shape = new THREE.Shape(pts);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.0016, bevelEnabled: false });
  }, [id]);
}

type Hw = { color: string; metal: number; rough: number };
const HW: Record<string, Hw> = {
  chrome: { color: "#dfe2e5", metal: 1, rough: 0.16 },
  gold: { color: "#d4a63f", metal: 1, rough: 0.22 },
  black: { color: "#1b1b1c", metal: 0.7, rough: 0.35 },
};

const pickupLayout = (kind: string, pickups: string) => {
  // [jenis, offset dari jembatan]
  const table: Record<string, [("s" | "h"), number][]> = {
    sss: [["s", 0.035], ["s", 0.1], ["s", 0.165]],
    hss: [["h", 0.04], ["s", 0.105], ["s", 0.17]],
    hh: [["h", 0.04], ["h", 0.15]],
    ss: [["s", 0.035], ["s", 0.15]],
    jj: [["s", 0.045], ["s", 0.15]],
    pj: [["s", 0.045], ["h", 0.16]],
  };
  void kind;
  return table[pickups] ?? table.sss;
};

type Handlers = {
  onBodyDown?: (x: number, y: number) => void;
  onBodyMove?: (x: number, y: number) => void;
  onBodyUp?: () => void;
};

export function guitarCenterY(cfg: GuitarConfig) {
  const d = BODIES[cfg.body];
  const L = cfg.kind === "bass" ? 0.864 : d.scale;
  const nutY = d.bridgeY + L;
  return (-0.27 + nutY + 0.175) / 2;
}

export function guitarHeight(cfg: GuitarConfig) {
  const d = BODIES[cfg.body];
  const L = cfg.kind === "bass" ? 0.864 : d.scale;
  return d.bridgeY + L + 0.175 + 0.27;
}

export function guitarLayout(cfg: GuitarConfig) {
  const d = BODIES[cfg.body];
  const L = cfg.kind === "bass" ? 0.864 : d.scale;
  return {
    bridgeY: d.bridgeY,
    nutY: d.bridgeY + L,
    centerY: guitarCenterY(cfg),
  };
}

export function Guitar({
  cfg,
  handlers,
}: {
  cfg: GuitarConfig;
  handlers?: Handlers;
}) {
  const bass = cfg.kind === "bass";
  const def = BODIES[cfg.body];
  const ac = cfg.body === "acoustic";
  const L = bass ? 0.864 : def.scale;
  const nStr = bass ? 4 : 6;
  const bridgeY = def.bridgeY;
  const nutY = bridgeY + L;
  const faceZ = def.depth / 2 + BEVEL;
  const neckBottom = faceZ + def.neckOffset;
  const neckThick = 0.024;
  const boardTop = neckBottom + neckThick + 0.008;
  const nFret = bass ? 20 : ac ? 20 : 22;
  const nutW = bass ? 0.0435 : 0.043;
  const heelW = bass ? 0.06 : 0.0565;
  const widthAt = (y: number) =>
    nutW + (heelW - nutW) * Math.min(1.1, (nutY - y) / (L * 0.72));
  const fretY = (n: number) => nutY - L * (1 - Math.pow(2, -n / 12));
  const fbEnd = fretY(nFret) - 0.012;
  const spanBridge = bass ? 0.06 : ac ? 0.058 : 0.052;
  const spanNut = nutW * 0.78;
  const span = (y: number) =>
    spanNut + (spanBridge - spanNut) * ((nutY - y) / (nutY - bridgeY));

  const finish = finishById(cfg.finish);
  const hw = HW[cfg.hardware] ?? HW.chrome;
  const neckColor = NECK_OPTIONS.find((n) => n.id === cfg.neck)?.color ?? "#d9b27a";
  const boardColor = FRETBOARD_OPTIONS.find((n) => n.id === cfg.fretboard)?.color ?? "#3d2218";
  const coverColor = COVER_OPTIONS.find((n) => n.id === cfg.cover)?.color ?? "#e6dbbd";
  const guardColor = GUARD_OPTIONS.find((n) => n.id === cfg.guard)?.color;
  const stringColor = STRING_OPTIONS.find((n) => n.id === cfg.strings)?.color ?? "#cfd2d6";
  const coated = !["nickel", "bronze"].includes(cfg.strings);

  const bodyGeo = useBodyGeometry(cfg.body);
  const guardGeo = useGuardGeometry(cfg.body);
  const carrierGeo = useCarrierGeometry(cfg.body);

  /* ----- texture ----- */
  const capMap = useMemo(() => {
    const bb = bodyGeo.boundingBox!;
    const w = bb.max.x - bb.min.x;
    const h = bb.max.y - bb.min.y;
    let t: THREE.Texture | null = null;
    if (finish.type === "burst") t = burstTexture(finish.color, finish.color2!);
    else if (finish.type === "wood")
      t = woodTexture(finish.color, 3, finish.color === "#5b3a24" ? 0.07 : 0.1);
    if (t) {
      t.repeat.set(1 / w, 1 / h);
      t.offset.set(-bb.min.x / w, -bb.min.y / h);
    }
    return t;
  }, [finish, bodyGeo]);

  const neckMap = useMemo(() => woodTexture(neckColor, 21, 0.07), [neckColor]);
  const boardMap = useMemo(() => woodTexture(boardColor, 5, 0.04), [boardColor]);
  const guardMap = useMemo(
    () => (cfg.guard === "tortoise" ? tortoiseTexture() : null),
    [cfg.guard],
  );

  useEffect(
    () => () => {
      capMap?.dispose();
    },
    [capMap],
  );

  const gloss = cfg.gloss;
  const clearcoat = gloss === "gloss" ? 1 : gloss === "satin" ? 0.25 : 0;
  const rough = gloss === "gloss" ? 0.22 : gloss === "satin" ? 0.5 : 0.8;
  const sideColor =
    finish.type === "burst"
      ? finish.color2!
      : finish.type === "wood"
        ? new THREE.Color(finish.color).multiplyScalar(0.75).getStyle()
        : finish.color;

  /* ----- geometri leher ----- */
  const neckGeo = useMemo(() => {
    const y0 = def.neckStartY;
    const s = new THREE.Shape([
      new THREE.Vector2(-widthAt(y0) / 2, y0),
      new THREE.Vector2(widthAt(y0) / 2, y0),
      new THREE.Vector2(nutW / 2, nutY),
      new THREE.Vector2(-nutW / 2, nutY),
    ]);
    return new THREE.ExtrudeGeometry(s, { depth: neckThick, bevelEnabled: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.body, cfg.kind]);

  const boardGeo = useMemo(() => {
    const s = new THREE.Shape([
      new THREE.Vector2(-widthAt(fbEnd) / 2, fbEnd),
      new THREE.Vector2(widthAt(fbEnd) / 2, fbEnd),
      new THREE.Vector2(nutW / 2, nutY),
      new THREE.Vector2(-nutW / 2, nutY),
    ]);
    return new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.body, cfg.kind]);

  const headGeo = useMemo(() => {
    const pts: P[] = [
      [-0.0215, 0], [0.0215, 0], [0.027, 0.06], [0.033, 0.14], [0.021, 0.175],
      [-0.021, 0.175], [-0.033, 0.14], [-0.027, 0.06],
    ];
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    return new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelEnabled: false });
  }, []);

  const frets = useMemo(() => {
    const out: { y: number; w: number }[] = [];
    for (let n = 1; n <= nFret; n++) {
      const y = fretY(n);
      out.push({ y, w: widthAt(y) });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.body, cfg.kind]);

  const dots = [3, 5, 7, 9, 15, 17, 19, 21].filter((n) => n <= nFret);

  /* ----- senar ----- */
  const gaugeK = cfg.gauge === "light" ? 0.85 : cfg.gauge === "heavy" ? 1.22 : 1;
  const radii = bass ? [0.0028, 0.0022, 0.0017, 0.0013] : [0.0013, 0.001, 0.0008, 0.0006, 0.0005, 0.0004];
  const strings = useMemo(() => {
    const list: { a: THREE.Vector3; b: THREE.Vector3; c: THREE.Vector3; r: number }[] = [];
    for (let i = 0; i < nStr; i++) {
      const f = i / (nStr - 1) - 0.5;
      const xb = f * span(bridgeY + 0.008);
      const xn = f * spanNut;
      const half = nStr / 2;
      const side = i < half ? -1 : 1;
      const row = i < half ? i : i - half;
      const rows = nStr / 2;
      const py = nutY + 0.04 + (row + 0.5) * (0.115 / rows) * (side < 0 ? 1 : 1);
      const post = new THREE.Vector3(side * 0.0125, py, neckBottom + 0.003 + 0.016 + 0.003);
      const a = new THREE.Vector3(xb, bridgeY + 0.008, faceZ + def.saddleZ);
      const b = new THREE.Vector3(xn, nutY, faceZ + def.nutZ);
      list.push({ a, b, c: post, r: radii[i] * gaugeK });
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.body, cfg.kind, cfg.gauge]);

  const pickups = ac ? [] : pickupLayout(cfg.kind, cfg.pickups);

  /* ----- stiker ----- */
  const stickerTex = useMemo(
    () =>
      cfg.stickers.map((s) => stickerTexture(s.shape, s.color, s.text)),
    [cfg.stickers],
  );
  useEffect(
    () => () => {
      stickerTex.forEach((t) => t.dispose());
    },
    [stickerTex],
  );

  const toLocal = (e: ThreeEvent<PointerEvent>) => {
    const p = e.object.worldToLocal(e.point.clone());
    return [p.x, p.y] as const;
  };
  const down = handlers?.onBodyDown;
  const move = handlers?.onBodyMove;
  const up = handlers?.onBodyUp;

  const tuners = useMemo(() => {
    const out: { x: number; y: number; side: number }[] = [];
    const rows = nStr / 2;
    for (let i = 0; i < nStr; i++) {
      const side = i < nStr / 2 ? -1 : 1;
      const row = i < nStr / 2 ? i : i - nStr / 2;
      out.push({ x: side * 0.0125, y: nutY + 0.04 + (row + 0.5) * (0.115 / rows), side });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.body, cfg.kind]);

  const headZ = neckBottom + 0.003;
  const headTop = headZ + 0.016;
  const hwMat = (
    <meshStandardMaterial color={hw.color} metalness={hw.metal} roughness={hw.rough} />
  );

  return (
    <group position={[0, -guitarCenterY(cfg), 0]}>
      {/* badan */}
      <mesh geometry={bodyGeo} castShadow>
        <meshPhysicalMaterial
          // material baru saat tekstur ada/tiada, supaya tekstur lama tidak menempel
          key={capMap ? "map" : "solid"}
          attach="material-0"
          color={finish.type === "burst" || finish.type === "wood" ? "#ffffff" : finish.color}
          map={capMap}
          metalness={finish.type === "metallic" ? 0.55 : 0}
          roughness={finish.type === "metallic" ? Math.max(0.18, rough - 0.05) : rough}
          clearcoat={clearcoat}
          clearcoatRoughness={0.06}
        />
        <meshPhysicalMaterial
          attach="material-1"
          color={sideColor}
          metalness={finish.type === "metallic" ? 0.55 : 0}
          roughness={rough}
          clearcoat={clearcoat}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* stiker */}
      <mesh
        geometry={carrierGeo}
        position={[0, 0, faceZ + 0.0026]}
        onPointerDown={
          down
            ? (e) => {
                e.stopPropagation();
                (e.target as Element).setPointerCapture?.(e.pointerId);
                const [x, y] = toLocal(e);
                down(x, y);
              }
            : undefined
        }
        onPointerMove={
          move
            ? (e) => {
                if (e.buttons !== 1) return;
                const [x, y] = toLocal(e);
                move(x, y);
              }
            : undefined
        }
        onPointerUp={up ? () => up() : undefined}
      >
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
        {cfg.stickers.map((s, i) => (
          <Decal
            key={s.uid}
            position={[s.x, s.y, 0]}
            rotation={[0, 0, (s.rot * Math.PI) / 180]}
            scale={[s.scale, s.scale, 0.02]}
            map={stickerTex[i]}
          >
            <meshPhysicalMaterial
              map={stickerTex[i]}
              transparent
              roughness={0.35}
              clearcoat={0.6}
              polygonOffset
              polygonOffsetFactor={-4}
              depthWrite={false}
            />
          </Decal>
        ))}
      </mesh>

      {/* pickguard */}
      {!ac && guardColor && (
        <mesh geometry={guardGeo} position={[0, 0, faceZ + 0.0006]}>
          <meshPhysicalMaterial
            key={guardMap ? "map" : "solid"}
            color={guardMap ? "#ffffff" : guardColor}
            map={guardMap}
            roughness={0.3}
            clearcoat={0.8}
          />
        </mesh>
      )}

      {/* leher */}
      <mesh geometry={neckGeo} position={[0, 0, neckBottom]}>
        <meshPhysicalMaterial color="#fff" map={neckMap} roughness={0.4} clearcoat={0.35} />
      </mesh>
      <mesh geometry={boardGeo} position={[0, 0, neckBottom + neckThick]}>
        <meshPhysicalMaterial color="#fff" map={boardMap} roughness={0.55} />
      </mesh>
      {frets.map((f, i) => (
        <mesh key={i} position={[0, f.y, boardTop + 0.0006]}>
          <boxGeometry args={[f.w * 0.98, 0.0022, 0.0022]} />
          <meshStandardMaterial color="#d9dbdd" metalness={1} roughness={0.25} />
        </mesh>
      ))}
      {dots.map((n) => (
        <mesh key={n} position={[0, (fretY(n) + fretY(n - 1)) / 2, boardTop + 0.0004]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.0032, 0.0032, 0.001, 20]} />
          <meshStandardMaterial color="#efe8d8" roughness={0.4} />
        </mesh>
      ))}
      {[-0.0085, 0.0085].map((dx) => (
        <mesh key={dx} position={[dx, (fretY(12) + fretY(11)) / 2, boardTop + 0.0004]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.0032, 0.0032, 0.001, 20]} />
          <meshStandardMaterial color="#efe8d8" roughness={0.4} />
        </mesh>
      ))}
      {/* nut */}
      <mesh position={[0, nutY - 0.002, boardTop + 0.001]}>
        <boxGeometry args={[nutW, 0.004, 0.004]} />
        <meshStandardMaterial color="#efe9db" roughness={0.5} />
      </mesh>

      {/* kepala */}
      <mesh geometry={headGeo} position={[0, nutY, headZ]}>
        <meshPhysicalMaterial color="#fff" map={neckMap} roughness={0.4} clearcoat={0.35} />
      </mesh>
      {tuners.map((t, i) => (
        <group key={i}>
          <mesh position={[t.x, t.y, headTop + 0.004]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.0035, 0.0035, 0.008, 14]} />
            {hwMat}
          </mesh>
          <mesh position={[t.side * 0.0345, t.y, headZ + 0.006]}>
            <boxGeometry args={[0.012, 0.015, 0.006]} />
            {hwMat}
          </mesh>
          <mesh position={[t.side * 0.0235, t.y, headZ + 0.006]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.0018, 0.0018, 0.022, 8]} />
            {hwMat}
          </mesh>
        </group>
      ))}

      {/* senar */}
      {strings.map((s, i) => (
        <group key={i}>
          <Rod a={s.a} b={s.b} r={s.r} color={stringColor} coated={coated} />
          <Rod a={s.b} b={s.c} r={s.r} color={stringColor} coated={coated} />
        </group>
      ))}

      {/* jembatan */}
      {ac ? (
        <group position={[0, bridgeY, faceZ]}>
          <mesh position={[0, 0, 0.007]}>
            <boxGeometry args={[0.16, 0.032, 0.014]} />
            <meshStandardMaterial color="#2a1710" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.008, 0.0148]}>
            <boxGeometry args={[0.116, 0.003, 0.002]} />
            <meshStandardMaterial color="#efe9db" roughness={0.4} />
          </mesh>
        </group>
      ) : (
        <group position={[0, bridgeY, faceZ]}>
          <mesh position={[0, 0, 0.004]}>
            <boxGeometry args={[spanBridge + 0.018, cfg.body === "singlecut" ? 0.012 : 0.05, 0.007]} />
            {hwMat}
          </mesh>
          {Array.from({ length: nStr }).map((_, i) => {
            const f = i / (nStr - 1) - 0.5;
            return (
              <mesh key={i} position={[f * spanBridge, 0.008, 0.0165]}>
                <boxGeometry args={[0.007, 0.008, 0.013]} />
                {hwMat}
              </mesh>
            );
          })}
          {cfg.body === "singlecut" && (
            <mesh position={[0, -0.045, 0.006]}>
              <boxGeometry args={[spanBridge + 0.02, 0.012, 0.01]} />
              {hwMat}
            </mesh>
          )}
        </group>
      )}

      {/* lubang suara */}
      {ac && (
        <group position={[0, 0.045, faceZ + 0.0008]}>
          <mesh>
            <circleGeometry args={[0.052, 56]} />
            <meshStandardMaterial color="#070605" roughness={1} />
          </mesh>
          <mesh>
            <ringGeometry args={[0.052, 0.062, 56]} />
            <meshStandardMaterial color="#1c120b" roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* pickup */}
      {pickups.map(([type, off], i) => {
        const y = bridgeY + off;
        const w = span(y) + 0.02;
        const hum = type === "h";
        const h = hum ? 0.04 : 0.017;
        return (
          <group key={i} position={[0, y, faceZ]}>
            <mesh position={[0, 0, hum ? 0.0055 : 0.004]}>
              <boxGeometry args={[w, h, hum ? 0.011 : 0.008]} />
              <meshPhysicalMaterial
                color={hum && cfg.cover === "chrome" ? "#cfd2d5" : coverColor}
                metalness={cfg.cover === "chrome" ? 1 : 0}
                roughness={cfg.cover === "chrome" ? 0.2 : 0.45}
                clearcoat={0.4}
              />
            </mesh>
            {Array.from({ length: nStr }).map((_, k) => {
              const f = k / (nStr - 1) - 0.5;
              return (
                <group key={k}>
                  {hum ? (
                    <>
                      <mesh position={[f * span(y), 0.01, 0.0112]} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.0028, 0.0028, 0.002, 10]} />
                        <meshStandardMaterial color="#8a8d90" metalness={1} roughness={0.3} />
                      </mesh>
                      <mesh position={[f * span(y), -0.01, 0.0112]} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.0028, 0.0028, 0.002, 10]} />
                        <meshStandardMaterial color="#8a8d90" metalness={1} roughness={0.3} />
                      </mesh>
                    </>
                  ) : (
                    <mesh position={[f * span(y), 0, 0.0084]} rotation={[Math.PI / 2, 0, 0]}>
                      <cylinderGeometry args={[0.0028, 0.0028, 0.002, 10]} />
                      <meshStandardMaterial color="#8a8d90" metalness={1} roughness={0.3} />
                    </mesh>
                  )}
                </group>
              );
            })}
          </group>
        );
      })}

      {/* knob */}
      {def.knobs.slice(0, cfg.pickups === "hh" || cfg.pickups === "pj" ? 4 : 3).map(([x, y], i) => (
        <group key={i} position={[x, y, faceZ]}>
          <mesh position={[0, 0, 0.009]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.0105, 0.0125, 0.018, 28]} />
            <meshStandardMaterial color="#17161a" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.0185]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.0085, 0.0085, 0.002, 28]} />
            {hwMat}
          </mesh>
        </group>
      ))}
    </group>
  );
}

const UP = new THREE.Vector3(0, 1, 0);

function Rod({
  a,
  b,
  r,
  color,
  coated,
}: {
  a: THREE.Vector3;
  b: THREE.Vector3;
  r: number;
  color: string;
  coated: boolean;
}) {
  const { pos, quat, len } = useMemo(() => {
    const dir = b.clone().sub(a);
    const len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
    const pos = a.clone().add(b).multiplyScalar(0.5);
    return { pos, quat, len };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[r, r, len, 7]} />
      <meshStandardMaterial color={color} metalness={coated ? 0.1 : 1} roughness={coated ? 0.5 : 0.28} />
    </mesh>
  );
}
