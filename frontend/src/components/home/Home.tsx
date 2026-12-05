"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { GuitarView, ViewCanvas } from "@/components/guitar/Scene";
import { Tour, type Chapter } from "@/components/Tour";
import { Footer } from "@/components/Footer";
import { HeroStage } from "@/components/home/HeroStage";
import { Pitch } from "@/components/home/Pitch";
import { BuildTeaser } from "@/components/home/BuildTeaser";
import { InstrumentShowcase } from "@/components/home/InstrumentShowcase";
import { InstrumentView } from "@/components/instruments/InstrumentView";
import { isInstrumentKind, type Instrument } from "@/lib/instruments";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { motionOff } from "@/lib/motion";
import {
  CATEGORIES,
  FINISHES,
  configFromProduct,
  finishById,
  rupiah,
  type Product,
} from "@/lib/catalog";
import { swatchBackground } from "@/lib/textures";

const CHAPTERS: Chapter[] = [
  {
    title: "Badan",
    text: "Pilih bentuk yang pas di pangkuanmu: contour yang ringan, single-cut yang tebal, offset yang nyaman dimainkan sambil duduk, atau dreadnought akustik.",
  },
  {
    title: "Leher",
    text: "Maple yang cepat atau wenge yang padat. Fretboard rosewood, eboni, atau maple, lengkap dengan titik penanda di tempatnya.",
  },
  {
    title: "Pickup",
    text: "Single-coil yang jernih, humbucker yang tebal, atau campurannya. Ganti susunan dan warna cover, posisinya langsung terlihat di badan.",
  },
  {
    title: "Senar",
    text: "Nikel perak, perunggu hangat, atau lapisan berwarna. Tiga ukuran gauge dari ringan sampai berat, lengkap dengan tuner di kepala gitar.",
  },
];

export function Home({ products, instruments }: { products: Product[]; instruments: Instrument[] }) {
  const hero = products[0];
  const showcase = products[5];
  const productsOf = (kind: Product["kind"]) => products.filter((p) => p.kind === kind);
  const tourCfg = useMemo(() => configFromProduct(hero, "pantai"), [hero]);
  const root = useRef<HTMLDivElement>(null);
  const [leftCfg, rightCfg] = useMemo(
    () => [
      configFromProduct(products.find((p) => p.body === "acoustic") ?? showcase),
      configFromProduct(products.find((p) => p.kind === "bass") ?? showcase),
    ],
    [products, showcase],
  );
  const rail = CATEGORIES.map((c) => {
    const items = isInstrumentKind(c.slug)
      ? instruments.filter((i) => i.kind === c.slug)
      : products.filter((p) => p.kind === c.slug);
    return { ...c, count: items.length, from: Math.min(...items.map((i) => i.price)) };
  }).filter((c) => c.count > 0);
  const [finish, setFinish] = useState(hero.finishes[0]);
  const heroCfg = useMemo(() => configFromProduct(hero, finish), [hero, finish]);
  const teaserCfg = useMemo(
    () => ({ ...configFromProduct(showcase, "cherry"), guard: "white" }),
    [showcase],
  );

  useGSAP(
    () => {
      if (!motionOff()) {
        const h1 = root.current!.querySelector<HTMLElement>(".hero__title")!;
        const rest = ".hero [data-enter]:not(.hero__title):not(.hero__stage)";
        gsap.set(rest, { y: 18 });
        let dead = false;
        let split: SplitText | null = null;
        let tl: gsap.core.Timeline | null = null;
        const run = () => {
          if (dead) return;
          split = SplitText.create(h1, {
            type: "lines",
            mask: "lines",
          });
          gsap.set(h1, { autoAlpha: 1 });
          tl = gsap.timeline({ defaults: { ease: "expo.out" } });
          tl.from(split.lines, { yPercent: 110, duration: 1.1, stagger: 0.09 })
            .to(rest, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0.25)
            .fromTo(
              ".hero__stage",
              { autoAlpha: 0, scale: 0.94 },
              { autoAlpha: 1, scale: 1, duration: 1.4, clearProps: "transform" },
              0.1,
            );
        };
        document.fonts.ready.then(run);
        return () => {
          dead = true;
          tl?.kill();
          split?.revert();
        };
      } else {
        gsap.set(".hero [data-enter]", { autoAlpha: 1 });
      }
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <ViewCanvas />
      <main id="main">
        <section className="hero" aria-labelledby="hero-h">
          <div className="wrap hero__pitch">
            <Pitch items={rail} />
          </div>
          <div className="wrap hero__grid">
            <div className="hero__copy">
              <h1 id="hero-h" className="hero__title" data-enter>
                Pilih alat musikmu, atau desain dan rakit sendiri
              </h1>
              <p className="hero__lede" data-enter>
                Setiap alat bisa diputar dalam 3D. Untuk gitar dan bass, buka studio dan susun
                bentuk, warna, senar, sampai stikernya.
              </p>
              <div className="hero__actions" data-enter>
                <a href="#alat" className="btn btn--solid">
                  Pilih alat
                </a>
                <Link href="/build" className="btn btn--ghost">
                  Rakit sendiri
                </Link>
              </div>
              <p className="hero__fact" data-enter>
                {products.length} gitar dan bass jadi, {FINISHES.length} finish, 7 bagian yang bisa
                diatur
              </p>
              <div className="hero__swatches" data-enter role="group" aria-label="Warna gitar">
                {hero.finishes.map((id) => {
                  const f = finishById(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      className="swatch"
                      aria-pressed={finish === id}
                      aria-label={f.name}
                      title={f.name}
                      onClick={() => setFinish(id)}
                      style={{ background: swatchBackground(f) }}
                    />
                  );
                })}
                <span className="hero__swatch-name">{finishById(finish).name}</span>
              </div>
            </div>
            <HeroStage cfg={heroCfg} product={hero} left={leftCfg} right={rightCfg} />
          </div>
          <nav className="wrap hero__rail" aria-label="Jenis alat">
            <ul data-enter>
              {rail.map((c) => (
                <li key={c.slug}>
                  <Link href={`/instruments/${c.slug}`}>
                    <strong>{c.name}</strong>
                    <span>
                      {c.count} model, mulai {rupiah(c.from)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </section>

        <Tour cfg={tourCfg} chapters={CHAPTERS} heading="Susunan sebuah gitar" />

        <section id="alat" className="choose" aria-labelledby="choose-h">
          <div className="wrap">
            <h2 id="choose-h">Lima jenis alat</h2>
            <ul className="choose__grid">
              {CATEGORIES.map((c) => {
                const kind = c.slug === "guitar" ? "guitar" : c.slug === "bass" ? "bass" : null;
                const demo = kind ? productsOf(kind)[kind === "guitar" ? 2 : 0] : null;
                const other = isInstrumentKind(c.slug) ? c.slug : null;
                const models = other ? instruments.filter((i) => i.kind === other) : [];
                const inner = (
                  <>
                    {demo ? (
                      <GuitarView
                        cfg={configFromProduct(demo)}
                        className="tile__view"
                        amp={0.25}
                        base={0.3}
                        pad={1.06}
                      />
                    ) : other && models.length ? (
                      <InstrumentView kind={other} finish={models[0].finishes[0]} className="tile__view" />
                    ) : null}
                    <div className="tile__meta">
                      <h3>{c.name}</h3>
                      <p>
                        {kind ? productsOf(kind).length : models.length} model, {c.line.toLowerCase()}
                      </p>
                    </div>
                  </>
                );
                return (
                  <li key={c.slug} className="tile">
                    <Link href={`/instruments/${c.slug}`} className="tile__link" draggable={false}>
                      {inner}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <BuildTeaser initial={teaserCfg} />

        <InstrumentShowcase instruments={instruments} />
      </main>
      <Footer />
    </div>
  );
}
