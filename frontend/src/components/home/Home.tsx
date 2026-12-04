"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { GuitarView, ViewCanvas } from "@/components/guitar/Scene";
import { Tour, type Chapter } from "@/components/Tour";
import { Footer } from "@/components/Footer";
import { HeroStage } from "@/components/home/HeroStage";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import {
  CATEGORIES,
  FINISHES,
  configFromProduct,
  finishById,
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

export function Home({ products }: { products: Product[] }) {
  const hero = products[0];
  const showcase = products[5];
  const productsOf = (kind: Product["kind"]) => products.filter((p) => p.kind === kind);
  const tourCfg = useMemo(() => configFromProduct(hero, "pantai"), [hero]);
  const root = useRef<HTMLDivElement>(null);
  const [finish, setFinish] = useState(hero.finishes[0]);
  const heroCfg = useMemo(() => configFromProduct(hero, finish), [hero, finish]);
  const [ctaFinish, setCtaFinish] = useState("cherry");
  const ctaCfg = useMemo(
    () => ({
      ...configFromProduct(showcase, ctaFinish),
      guard: "white",
    }),
    [showcase, ctaFinish],
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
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
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".hero [data-enter]", { autoAlpha: 1 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <ViewCanvas />
      <main id="main">
        <section className="hero" aria-labelledby="hero-h">
          <div className="wrap hero__grid">
            <div className="hero__copy">
              <h1 id="hero-h" className="hero__title" data-enter>
                Gitar dan bass, jadi atau rakitan sendiri
              </h1>
              <p className="hero__lede" data-enter>
                Pilih model dari bengkel kami, atau buka studio 3D dan susun bentuk, warna,
                senar, sampai stikernya sendiri.
              </p>
              <div className="hero__actions" data-enter>
                <Link href="/instruments/guitar" className="btn btn--solid">
                  Lihat gitar
                </Link>
                <Link href="/build" className="btn btn--ghost">
                  Rakit sendiri
                </Link>
              </div>
              <p className="hero__fact" data-enter>
                {products.length} model jadi, {FINISHES.length} finish, 7 bagian yang bisa kamu
                atur.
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
            <HeroStage cfg={heroCfg} product={hero} />
          </div>
        </section>

        <Tour cfg={tourCfg} chapters={CHAPTERS} heading="Susunan sebuah gitar" />

        <section className="choose" aria-labelledby="choose-h">
          <div className="wrap">
            <h2 id="choose-h">Pilih alat musikmu</h2>
            <ul className="choose__grid">
              {CATEGORIES.map((c) => {
                const kind = c.slug === "guitar" ? "guitar" : c.slug === "bass" ? "bass" : null;
                const demo = kind ? productsOf(kind)[kind === "guitar" ? 2 : 0] : null;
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
                    ) : (
                      <div className="tile__view tile__view--soon" aria-hidden="true">
                        <span>{c.name.slice(0, 1)}</span>
                      </div>
                    )}
                    <div className="tile__meta">
                      <h3>{c.name}</h3>
                      <p>
                        {kind ? `${productsOf(kind).length} model, ${c.line.toLowerCase()}` : c.line}
                      </p>
                    </div>
                  </>
                );
                return (
                  <li key={c.slug} className={c.live ? "tile" : "tile tile--soon"}>
                    {c.live ? (
                      <Link href={`/instruments/${c.slug}`} className="tile__link" draggable={false}>
                        {inner}
                      </Link>
                    ) : (
                      <div className="tile__link" aria-disabled="true">
                        {inner}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="cta" aria-labelledby="cta-h">
          <div className="wrap cta__grid">
            <div className="cta__copy">
              <h2 id="cta-h">Rakit gitarmu sendiri</h2>
              <p>
                Mulai dari bentuk badan, lanjut ke kayu, pickup, hardware, dan senar. Tempel
                stiker di mana saja di badan, lalu putar gitarnya untuk memeriksa dari semua sisi.
              </p>
              <div className="cta__swatches" role="group" aria-label="Coba warna">
                {["cherry", "madu", "pinus", "kabut", "bara", "gading", "walnut", "arang"].map(
                  (id) => {
                    const f = finishById(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        className="swatch"
                        aria-pressed={ctaFinish === id}
                        aria-label={f.name}
                        title={f.name}
                        onMouseEnter={() => setCtaFinish(id)}
                        onFocus={() => setCtaFinish(id)}
                        onClick={() => setCtaFinish(id)}
                        style={{ background: swatchBackground(f) }}
                      />
                    );
                  },
                )}
              </div>
              <Link href="/build" className="btn btn--solid">
                Buka studio rakit
              </Link>
            </div>
            <div className="cta__stage">
              <GuitarView cfg={ctaCfg} className="cta__view" amp={0.4} base={-0.3} pad={1.04} />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
