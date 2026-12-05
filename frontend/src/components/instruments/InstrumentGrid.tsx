"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ViewCanvas } from "@/components/guitar/Scene";
import { Footer } from "@/components/Footer";
import { useCartStore } from "@/store/cart";
import { finishById, rupiah } from "@/lib/catalog";
import { INSTRUMENT_COPY, type Instrument, type InstrumentKind } from "@/lib/instruments";
import { swatchBackground } from "@/lib/textures";
import { InstrumentView } from "./InstrumentView";

function Card({ item }: { item: Instrument }) {
  const [finish, setFinish] = useState(item.finishes[0]);
  const [added, setAdded] = useState(false);
  const add = useCartStore((s) => s.add);
  return (
    <article className="pcard">
      <div className="pcard__media">
        <InstrumentView kind={item.kind} finish={finish} className="pcard__view" />
      </div>
      <div className="pcard__body">
        <div className="pcard__top">
          <p className="pcard__brand">{item.brand}</p>
          <p className="pcard__price">{rupiah(item.price)}</p>
        </div>
        <h2 className="pcard__name">{item.name}</h2>
        <p className="pcard__line">{item.summary}</p>
        <dl className="pcard__specs">
          {item.specs.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="pcard__swatches" role="group" aria-label={`Warna ${item.name}`}>
          {item.finishes.map((id) => {
            const f = finishById(id);
            return (
              <button
                key={id}
                type="button"
                className="swatch swatch--sm"
                aria-pressed={finish === id}
                aria-label={f.name}
                title={f.name}
                onClick={() => {
                  setFinish(id);
                  setAdded(false);
                }}
                style={{ background: swatchBackground(f) }}
              />
            );
          })}
          <span className="pcard__finish">{finishById(finish).name}</span>
        </div>
        <button
          type="button"
          className="btn btn--ghost btn--sm pcard__add"
          onClick={() => {
            add({
              id: `${item.slug}:${finish}`,
              title: `${item.brand} ${item.name}`,
              sub: finishById(finish).name,
              price: item.price,
            });
            setAdded(true);
          }}
        >
          <span aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={String(added)}
                style={{ display: "inline-block" }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
              >
                {added ? "Masuk keranjang" : "Tambah ke keranjang"}
              </motion.span>
            </AnimatePresence>
          </span>
        </button>
      </div>
    </article>
  );
}

export function InstrumentGrid({ kind, items }: { kind: InstrumentKind; items: Instrument[] }) {
  const copy = INSTRUMENT_COPY[kind];
  return (
    <>
      <ViewCanvas />
      <main id="main" className="shop">
        <div className="wrap">
          <header className="shop__head">
            <h1 className="shop__title">{copy.title}</h1>
            <p className="shop__lede">{copy.lede}</p>
          </header>
          <div className="shop__grid">
            {items.map((item) => (
              <Card key={item.slug} item={item} />
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
