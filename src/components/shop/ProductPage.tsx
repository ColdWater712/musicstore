"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Viewer } from "@/components/guitar/Viewer";
import { ViewCanvas } from "@/components/guitar/Scene";
import { Tour, type Chapter } from "@/components/Tour";
import { Footer } from "@/components/Footer";
import { gsap, useGSAP } from "@/lib/gsap";
import { useQueryParam } from "@/lib/mounted";
import { useCartStore } from "@/store/cart";
import {
  configFromProduct,
  finishById,
  rupiah,
  productsOf,
  type Product,
} from "@/lib/catalog";
import { swatchBackground } from "@/lib/textures";

function chaptersFor(p: Product): Chapter[] {
  const spec = (k: string) => p.specs.find(([n]) => n === k)?.[1];
  const ac = p.body === "acoustic";
  return [
    {
      title: ac ? "Top dan badan" : "Badan",
      text: ac
        ? `${spec("Top")}. Punggung dan sisi ${spec("Punggung dan sisi")?.toLowerCase()}, dengan bentuk dreadnought yang penuh.`
        : `${spec("Body")}, bentuk ${p.line.split(", ")[1]}. ${p.summary.split(".")[0]}.`,
    },
    {
      title: "Leher",
      text: `${spec("Leher")}. ${spec("Fretboard")}. Skala ${spec("Skala")}.`,
    },
    {
      title: ac ? "Lubang suara" : "Pickup",
      text: ac
        ? `Lubang suara dengan rosette gelap. ${spec("Tuner")}.`
        : `${spec("Pickup")}. ${spec("Jembatan") ?? spec("Hardware") ?? ""}.`,
    },
    {
      title: "Kepala dan senar",
      text: `Tuner ${p.hardware === "gold" ? "berwarna emas" : p.hardware === "black" ? "hitam doff" : "krom"}, nut yang rapi, dan senar ${p.kind === "bass" ? "bass empat" : "enam"} yang bisa kamu ganti sendiri di studio.`,
    },
  ];
}

export function ProductPage({ product: p }: { product: Product }) {
  const root = useRef<HTMLDivElement>(null);
  const urlFinish = useQueryParam("f");
  const [picked, setPicked] = useState<string | null>(null);
  const finish =
    picked ?? (urlFinish && p.finishes.includes(urlFinish) ? urlFinish : p.finishes[0]);
  const setFinish = setPicked;
  const [added, setAdded] = useState(false);
  const add = useCartStore((s) => s.add);
  const cfg = useMemo(() => configFromProduct(p, finish), [p, finish]);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 2200);
    return () => clearTimeout(t);
  }, [added]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(".pdp [data-enter]", { y: 18 });
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .to(".pdp [data-enter]", { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.07 })
          .fromTo(".pdp__stage", { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 1.3 }, 0);
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".pdp [data-enter], .pdp__stage", { autoAlpha: 1 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const fin = finishById(finish);
  const others = productsOf(p.kind).filter((o) => o.slug !== p.slug).slice(0, 3);

  return (
    <div ref={root}>
      <ViewCanvas />
      <main id="main">
        <section className="pdp" aria-labelledby="pdp-h">
          <div className="wrap pdp__grid">
            <div className="pdp__stage">
              <Viewer cfg={cfg} autoRotate zoom={false} className="pdp__canvas" />
              <p className="pdp__hint">Seret untuk memutar</p>
            </div>
            <div className="pdp__info">
              <nav aria-label="Jejak halaman" className="crumbs" data-enter>
                <Link href={`/instruments/${p.kind}`}>{p.kind === "bass" ? "Bass" : "Gitar"}</Link>
                <span aria-hidden="true">/</span>
                <span>{p.brand}</span>
              </nav>
              <h1 id="pdp-h" className="pdp__name" data-enter>
                {p.brand} {p.name}
              </h1>
              <p className="pdp__line" data-enter>{p.line}</p>
              <p className="pdp__price" data-enter>{rupiah(p.price)}</p>
              <p className="pdp__summary" data-enter>{p.summary}</p>

              <div className="pdp__color" data-enter>
                <div className="pdp__color-head">
                  <span>Warna</span>
                  <strong>{fin.name}</strong>
                </div>
                <div className="pdp__swatches" role="group" aria-label="Pilih warna">
                  {p.finishes.map((id) => {
                    const f = finishById(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        className="swatch swatch--lg"
                        aria-pressed={finish === id}
                        aria-label={f.name}
                        title={f.name}
                        onClick={() => setFinish(id)}
                        style={{ background: swatchBackground(f) }}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="pdp__actions" data-enter>
                <button
                  type="button"
                  className="btn btn--solid"
                  onClick={() => {
                    add({
                      id: `${p.slug}:${finish}`,
                      title: `${p.brand} ${p.name}`,
                      sub: fin.name,
                      price: p.price,
                    });
                    setAdded(true);
                  }}
                >
                  {added ? "Masuk keranjang" : "Tambah ke keranjang"}
                </button>
                <Link href={`/build?p=${p.slug}&f=${finish}`} className="btn btn--ghost">
                  Ubah di studio
                </Link>
              </div>
              <p className="pdp__status" role="status" aria-live="polite">
                {added ? (
                  <>
                    Sudah di keranjang. <Link href="/cart">Lihat keranjang</Link>
                  </>
                ) : null}
              </p>

              <dl className="specs" data-enter>
                {p.specs.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <Tour cfg={cfg} chapters={chaptersFor(p)} heading={`Dari dekat: ${p.name}`} />

        <section className="more" aria-labelledby="more-h">
          <div className="wrap">
            <h2 id="more-h">Model lain</h2>
            <ul className="more__list">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/instruments/${o.kind}/${o.slug}`} className="more__item">
                    <span className="more__brand">{o.brand}</span>
                    <span className="more__name">{o.name}</span>
                    <span className="more__line">{o.line}</span>
                    <span className="more__price">{rupiah(o.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
