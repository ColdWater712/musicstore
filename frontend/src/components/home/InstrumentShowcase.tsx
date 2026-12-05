"use client";

import Link from "next/link";
import { useState } from "react";
import { InstrumentView } from "@/components/instruments/InstrumentView";
import { finishById, rupiah } from "@/lib/catalog";
import { INSTRUMENT_COPY, type Instrument, type InstrumentKind } from "@/lib/instruments";
import { swatchBackground } from "@/lib/textures";

/**
 * Tiap alat punya susunan sendiri mengikuti bentuknya (lihat .show--* di CSS):
 * ukulele tegak di samping teks, keyboard selebar halaman, drum dengan daftar set.
 */
function Segment({ kind, items }: { kind: InstrumentKind; items: Instrument[] }) {
  const copy = INSTRUMENT_COPY[kind];
  const colors = Array.from(new Set(items.flatMap((i) => i.finishes))).slice(0, 7);
  const [finish, setFinish] = useState(items[0].finishes[0]);

  return (
    <section className={`show show--${kind}`} aria-labelledby={`${kind}-h`}>
      <div className="wrap show__grid">
        <div className="show__stage">
          <InstrumentView kind={kind} finish={finish} className="show__view" />
        </div>
        <div className="show__copy">
          <h2 id={`${kind}-h`}>{copy.heading}</h2>
          <p>{copy.lede}</p>
        </div>
        <div className="show__buy">
          <div className="show__swatches" role="group" aria-label={`Warna ${copy.title}`}>
            {colors.map((id) => {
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
          </div>
          {kind === "drum" ? (
            <ul className="show__list">
              {items.map((i) => (
                <li key={i.slug}>
                  <span>
                    {i.brand} {i.name}
                  </span>
                  <span>{rupiah(i.price)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="show__price">Mulai {rupiah(Math.min(...items.map((i) => i.price)))}</p>
          )}
          <Link href={`/instruments/${kind}`} className="btn btn--solid">
            Lihat {copy.title.toLowerCase()}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function InstrumentShowcase({ instruments }: { instruments: Instrument[] }) {
  return (["ukulele", "keyboard", "drum"] as const).map((kind) => {
    const items = instruments.filter((i) => i.kind === kind);
    return items.length ? <Segment key={kind} kind={kind} items={items} /> : null;
  });
}
