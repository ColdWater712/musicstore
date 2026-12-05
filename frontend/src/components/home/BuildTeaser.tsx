"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { GuitarView } from "@/components/guitar/Scene";
import { Price } from "@/components/Price";
import { encodeConfig } from "@/store/builder";
import { useMounted } from "@/lib/mounted";
import {
  BODY_OPTIONS,
  GUARD_OPTIONS,
  HARDWARE_OPTIONS,
  PICKUP_OPTIONS,
  STRING_OPTIONS,
  finishById,
  totalPrice,
  type GuitarConfig,
  type Option,
} from "@/lib/catalog";
import { swatchBackground } from "@/lib/textures";

const COLORS = ["cherry", "madu", "pinus", "kabut", "bara", "gading", "walnut", "arang"];

const PARTS = [
  { key: "body", label: "Badan", options: BODY_OPTIONS as Option[] },
  { key: "finish", label: "Warna", options: null },
  { key: "guard", label: "Pickguard", options: GUARD_OPTIONS },
  { key: "pickups", label: "Pickup", options: PICKUP_OPTIONS.guitar },
  { key: "hardware", label: "Hardware", options: HARDWARE_OPTIONS },
  { key: "strings", label: "Senar", options: STRING_OPTIONS },
] as const;

type PartKey = (typeof PARTS)[number]["key"];

/** Rakit singkat di beranda; hasilnya bisa dilanjutkan di studio. */
export function BuildTeaser({ initial }: { initial: GuitarConfig }) {
  const [cfg, setCfg] = useState(initial);
  const [part, setPart] = useState<PartKey>("body");
  const mounted = useMounted();
  const current = PARTS.find((p) => p.key === part)!;
  // akustik tidak punya pickguard dan pickup terpisah
  const locked = cfg.body === "acoustic" && (part === "guard" || part === "pickups");

  const set = (key: PartKey, value: string) => setCfg((c) => ({ ...c, [key]: value }));

  return (
    <section className="cta" aria-labelledby="cta-h">
      <div className="wrap cta__grid">
        <div className="cta__copy">
          <h2 id="cta-h">Rakit gitarmu sendiri</h2>
          <p>
            Pilih bagiannya di sini dan lihat gitarnya langsung berubah. Kayu leher, stiker, dan
            detail lain menunggu di studio.
          </p>

          <div className="teaser__tabs" role="group" aria-label="Bagian gitar">
            {PARTS.map((p) => (
              <button
                key={p.key}
                type="button"
                className="teaser__tab"
                aria-pressed={part === p.key}
                onClick={() => setPart(p.key)}
              >
                {p.label}
                {part === p.key && <motion.span layoutId="teaser-line" className="teaser__line" aria-hidden="true" />}
              </button>
            ))}
          </div>

          <div className="teaser__options" role="group" aria-label={`Pilihan ${current.label}`}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={part}
                className="teaser__panel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.16 }}
              >
            {locked ? (
              <p className="teaser__note">Gitar akustik tidak memakai bagian ini.</p>
            ) : current.options ? (
              current.options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className="chip"
                  aria-pressed={cfg[part] === o.id}
                  onClick={() => set(part, o.id)}
                >
                  {o.name}
                </button>
              ))
            ) : (
              COLORS.map((id) => {
                const f = finishById(id);
                return (
                  <button
                    key={id}
                    type="button"
                    className="swatch"
                    aria-pressed={cfg.finish === id}
                    aria-label={f.name}
                    title={f.name}
                    onClick={() => set("finish", id)}
                    style={{ background: swatchBackground(f) }}
                  />
                );
              })
            )}
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="teaser__price">
            <span>Perkiraan harga</span>
            <Price value={totalPrice(cfg)} />
          </p>
          <Link
            href={mounted ? `/build?d=${encodeURIComponent(encodeConfig(cfg))}` : "/build"}
            className="btn btn--solid"
          >
            Buka studio rakit
          </Link>
        </div>
        <div className="cta__stage">
          <GuitarView cfg={cfg} className="cta__view" amp={0.4} base={-0.3} pad={1.04} />
        </div>
      </div>
    </section>
  );
}
