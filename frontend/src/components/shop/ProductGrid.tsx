"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { GuitarView, ViewCanvas } from "@/components/guitar/Scene";
import { Footer } from "@/components/Footer";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { motionOff } from "@/lib/motion";
import {
  configFromProduct,
  finishById,
  rupiah,
  type Kind,
  type Product,
} from "@/lib/catalog";
import { swatchBackground } from "@/lib/textures";
import { stageFor } from "@/lib/stage";

const COPY: Record<Kind, { title: string; lede: string; build: string }> = {
  guitar: {
    title: "Gitar",
    lede: "Elektrik dan akustik dari tiga merek. Klik warna untuk melihat gitarnya berganti, atau buka studio dan rakit versimu sendiri.",
    build: "Rakit gitar sendiri",
  },
  bass: {
    title: "Bass",
    lede: "Bass empat senar dengan skala panjang. Pilih warna di kartu, atau buka studio dan susun basmu dari nol.",
    build: "Rakit bass sendiri",
  },
};

function ProductCard({ p }: { p: Product }) {
  const [finish, setFinish] = useState(p.finishes[0]);
  const cfg = useMemo(() => configFromProduct(p, finish), [p, finish]);
  const href = `/instruments/${p.kind}/${p.slug}?f=${finish}`;
  const specs = p.specs.slice(0, 3);
  return (
    // hanya posisi dan geser: model 3D digambar di kanvas terpisah, jadi tidak ikut memudar
    <motion.article
      className="pcard"
      layout="position"
      initial={{ y: 8 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link href={href} className="pcard__media" style={{ background: stageFor(finish).bg }} draggable={false} aria-label={`${p.brand} ${p.name}, lihat detail`}>
        <GuitarView
          cfg={cfg}
          className="pcard__view"
          amp={0.22}
          base={0.3}
          pad={1.08}
        />
      </Link>
      <div className="pcard__body">
        <div className="pcard__top">
          <p className="pcard__brand">{p.brand}</p>
          <p className="pcard__price">{rupiah(p.price)}</p>
        </div>
        <h2 className="pcard__name">
          <Link href={href}>{p.name}</Link>
        </h2>
        <p className="pcard__line">{p.line}</p>
        <dl className="pcard__specs">
          {specs.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="pcard__swatches" role="group" aria-label={`Warna ${p.name}`}>
          {p.finishes.map((id) => {
            const f = finishById(id);
            return (
              <button
                key={id}
                type="button"
                className="swatch swatch--sm"
                aria-pressed={finish === id}
                aria-label={f.name}
                title={f.name}
                onClick={() => setFinish(id)}
                style={{ background: swatchBackground(f) }}
              />
            );
          })}
          <span className="pcard__finish">{finishById(finish).name}</span>
        </div>
      </div>
    </motion.article>
  );
}

export function ProductGrid({ kind, products: all }: { kind: Kind; products: Product[] }) {
  const root = useRef<HTMLDivElement>(null);
  const brands = useMemo(() => Array.from(new Set(all.map((p) => p.brand))), [all]);
  const [brand, setBrand] = useState<string | null>(null);
  const list = brand ? all.filter((p) => p.brand === brand) : all;
  const copy = COPY[kind];

  useGSAP(
    () => {
      if (!motionOff()) {
        const h = root.current!.querySelector<HTMLElement>(".shop__title")!;
        const rest = ".shop__head [data-enter]:not(.shop__title), .shop__tools[data-enter]";
        gsap.set(rest, { y: 16 });
        let dead = false;
        let split: SplitText | null = null;
        let tl: gsap.core.Timeline | null = null;
        document.fonts.ready.then(() => {
          if (dead) return;
          split = SplitText.create(h, { type: "chars", mask: "chars" });
          gsap.set(h, { autoAlpha: 1 });
          tl = gsap
            .timeline({ defaults: { ease: "expo.out" } })
            .from(split.chars, { yPercent: 105, duration: 1, stagger: 0.05 })
            .to(rest, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1 }, 0.3);
        });
        return () => {
          dead = true;
          tl?.kill();
          split?.revert();
        };
      } else {
        gsap.set("[data-enter]", { autoAlpha: 1 });
      }
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <ViewCanvas />
      <main id="main" className="shop">
        <div className="wrap">
          <header className="shop__head">
            <h1 className="shop__title" data-enter>{copy.title}</h1>
            <p className="shop__lede" data-enter>{copy.lede}</p>
          </header>
          <div className="shop__tools" data-enter>
            <div className="chips" role="group" aria-label="Filter merek">
              <button type="button" className="chip" aria-pressed={brand === null} onClick={() => setBrand(null)}>
                Semua merek
              </button>
              {brands.map((b) => (
                <button
                  key={b}
                  type="button"
                  className="chip"
                  aria-pressed={brand === b}
                  onClick={() => setBrand(b)}
                >
                  {b}
                </button>
              ))}
            </div>
            <p className="shop__count" aria-live="polite">{list.length} model</p>
          </div>

          <div className="shop__grid">
            <Link href={`/build?kind=${kind}`} className="build-card">
              <span className="build-card__title">{copy.build}</span>
              <span className="build-card__text">
                Bentuk, warna, kayu, pickup, senar, dan stiker. Semuanya bisa kamu putar dalam 3D.
              </span>
              <span className="build-card__go" aria-hidden="true">
                Buka studio
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
            {list.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
