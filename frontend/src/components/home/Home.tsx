"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { GuitarView, ViewCanvas } from "@/components/guitar/Scene";
import { Tour, type Chapter } from "@/components/Tour";
import { Footer } from "@/components/Footer";
import { HeroStage, wrapOffset, type HeroItem } from "@/components/home/HeroStage";
import { Pitch } from "@/components/home/Pitch";
import { BuildTeaser } from "@/components/home/BuildTeaser";
import { InstrumentShowcase } from "@/components/home/InstrumentShowcase";
import { InstrumentView } from "@/components/instruments/InstrumentView";
import { isInstrumentKind, type Instrument } from "@/lib/instruments";
import { gsap, useGSAP } from "@/lib/gsap";
import { motionOff } from "@/lib/motion";
import {
  CATEGORIES,
  configFromProduct,
  finishById,
  rupiah,
  type Product,
} from "@/lib/catalog";
import { swatchBackground } from "@/lib/textures";
import { stageFor } from "@/lib/stage";
import { useCartStore } from "@/store/cart";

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
  // korsel di hero: `turn` terus bertambah atau berkurang, indeksnya diambil melingkar
  const [turn, setTurn] = useState(0);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [auto, setAuto] = useState(false);
  const [added, setAdded] = useState("");
  const add = useCartStore((s) => s.add);
  const items: HeroItem[] = useMemo(
    () => products.map((p) => ({ product: p, cfg: configFromProduct(p, picked[p.slug]) })),
    [products, picked],
  );
  const count = items.length;
  const current = ((turn % count) + count) % count;
  const { product: chosen, cfg: chosenCfg } = items[current];
  const finish = chosenCfg.finish;
  const stage = stageFor(finish);
  const cartId = `${chosen.slug}:${finish}`;
  const step = (by: number) => setTurn((t) => t + by);
  // deretan model ikut bergeser ke yang terpilih, tanpa menggulir halaman
  const models = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = models.current;
    const on = list?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!list || !on) return;
    const gap = on.getBoundingClientRect().left - list.getBoundingClientRect().left;
    list.scrollTo({
      left: list.scrollLeft + gap - (list.clientWidth - on.offsetWidth) / 2,
      behavior: motionOff() ? "auto" : "smooth",
    });
  }, [current]);
  const teaserCfg = useMemo(
    () => ({ ...configFromProduct(showcase, "cherry"), guard: "white" }),
    [showcase],
  );

  useGSAP(
    () => {
      if (motionOff()) {
        gsap.set(".hero [data-enter]", { autoAlpha: 1 });
        return;
      }
      gsap.fromTo(
        ".hero [data-enter]",
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "expo.out", clearProps: "transform" },
      );
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <ViewCanvas />
      <main id="main">
        <section
          className="hero"
          aria-labelledby="hero-h"
          style={{ "--stage": stage.bg, "--stage-ink": stage.ink } as CSSProperties}
        >
          <div className="wrap hero__pitch">
            <Pitch
              name={chosen.name}
              price={chosen.price}
              href={`/instruments/${chosen.kind}/${chosen.slug}?f=${finish}`}
            />
          </div>
          <div className="wrap hero__show">
            <HeroStage items={items} turn={turn} auto={auto} onStep={step} />
          </div>
          <div className="wrap hero__picker">
            <ul ref={models} data-enter aria-label="Pilih gitar atau bass">
              {items.map(({ product: p }, i) => (
                <li key={p.slug}>
                  <button
                    type="button"
                    className="hero__model"
                    aria-pressed={i === current}
                    onClick={() => step(Math.round(wrapOffset(i - current, count)))}
                  >
                    <strong>{p.name}</strong>
                    <span>{p.kind === "bass" ? "Bass" : p.body === "acoustic" ? "Akustik" : "Elektrik"}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="wrap hero__grid">
            <div className="hero__copy">
              <div className="hero__info" data-enter>
                <p className="hero__model-name" aria-live="polite">
                  {chosen.brand} {chosen.name}, {finishById(finish).name}
                </p>
                <div className="hero__swatches" role="group" aria-label={`Warna ${chosen.name}`}>
                  {chosen.finishes.map((id) => {
                    const f = finishById(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        className="swatch"
                        aria-pressed={finish === id}
                        aria-label={f.name}
                        title={f.name}
                        onClick={() => setPicked((m) => ({ ...m, [chosen.slug]: id }))}
                        style={{ background: swatchBackground(f) }}
                      />
                    );
                  })}
                </div>
              </div>
              <div className="hero__actions" data-enter>
                <button type="button" className="btn btn--ghost" aria-pressed={auto} onClick={() => setAuto((v) => !v)}>
                  {auto ? "Hentikan putaran" : "Putar otomatis"}
                </button>
                <Link href={`/build?p=${chosen.slug}&f=${finish}`} className="btn btn--ghost">
                  Ubah di studio
                </Link>
                <button
                  type="button"
                  className="btn btn--solid"
                  onClick={() => {
                    add({
                      id: cartId,
                      title: `${chosen.brand} ${chosen.name}`,
                      sub: finishById(finish).name,
                      price: chosen.price,
                    });
                    setAdded(cartId);
                  }}
                >
                  {added === cartId ? "Masuk keranjang" : "Tambah ke keranjang"}
                </button>
                <p className="sr-only" role="status">
                  {added === cartId ? `${chosen.name} ditambahkan, ${rupiah(chosen.price)}` : ""}
                </p>
              </div>
            </div>
          </div>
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
                const shown = demo ? demo.finishes[0] : (models[0]?.finishes[0] ?? "madu");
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
                  <li key={c.slug} className="tile" style={{ "--stage": stageFor(shown).bg } as CSSProperties}>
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
