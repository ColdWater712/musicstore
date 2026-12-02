"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Viewer, type ShotId } from "@/components/guitar/Viewer";
import { gsap, useGSAP } from "@/lib/gsap";
import { decodeConfig, encodeConfig, useBuilder, type Tab } from "@/store/builder";
import { useCartStore } from "@/store/cart";
import {
  BODY_OPTIONS,
  COVER_OPTIONS,
  DEFAULT_CONFIG,
  FINISHES,
  FRETBOARD_OPTIONS,
  GAUGE_OPTIONS,
  GLOSS_OPTIONS,
  GUARD_OPTIONS,
  HARDWARE_OPTIONS,
  MAX_STICKERS,
  NECK_OPTIONS,
  PICKUP_OPTIONS,
  STICKER_COLORS,
  STICKER_PRICE,
  STICKER_SHAPES,
  STRING_OPTIONS,
  configFromProduct,
  finishById,
  priceLines,
  productBySlug,
  rupiah,
  totalPrice,
  type GuitarConfig,
  type Option,
  type StickerShape,
} from "@/lib/catalog";
import { STICKER_PATHS, swatchBackground } from "@/lib/textures";

const customId = () => `custom:${crypto.randomUUID()}`;

const TABS: { id: Tab; label: string }[] = [
  { id: "bentuk", label: "Bentuk" },
  { id: "warna", label: "Warna" },
  { id: "leher", label: "Leher" },
  { id: "pickup", label: "Pickup" },
  { id: "hardware", label: "Hardware" },
  { id: "senar", label: "Senar" },
  { id: "stiker", label: "Stiker" },
];

const SHOTS: { id: ShotId; label: string }[] = [
  { id: "full", label: "Seluruh" },
  { id: "body", label: "Badan" },
  { id: "neck", label: "Leher" },
  { id: "head", label: "Kepala" },
];

function ColorChips({
  options,
  value,
  onChange,
  label,
}: {
  options: Option[];
  value: string;
  onChange: (id: string) => void;
  label: string;
}) {
  return (
    <div className="opt-chips" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className="opt-chip"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
        >
          {o.color ? (
            <span className="opt-chip__dot" style={{ background: o.color }} aria-hidden="true" />
          ) : (
            <span className="opt-chip__dot opt-chip__dot--none" aria-hidden="true" />
          )}
          <span className="opt-chip__name">{o.name}</span>
          {o.price > 0 && <span className="opt-chip__price">+{rupiah(o.price)}</span>}
        </button>
      ))}
    </div>
  );
}

function Choice({
  options,
  value,
  onChange,
  label,
}: {
  options: Option[];
  value: string;
  onChange: (id: string) => void;
  label: string;
}) {
  return (
    <div className="choice" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          className="choice__item"
          onClick={() => onChange(o.id)}
        >
          <span className="choice__name">{o.name}</span>
          {o.hint && <span className="choice__hint">{o.hint}</span>}
          <span className="choice__price">{o.price > 0 ? `+${rupiah(o.price)}` : "Termasuk"}</span>
        </button>
      ))}
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="group">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function StickerGlyph({ shape }: { shape: StickerShape }) {
  if (shape === "text")
    return (
      <span className="glyph glyph--text" aria-hidden="true">
        Aa
      </span>
    );
  return (
    <svg className="glyph" viewBox="0 0 100 100" aria-hidden="true">
      {STICKER_PATHS[shape].map((p, i) =>
        p.stroke ? (
          <path key={i} d={p.d} fill="none" stroke="currentColor" strokeWidth={p.stroke} strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path key={i} d={p.d} fill="currentColor" />
        ),
      )}
    </svg>
  );
}

function StickerPanel() {
  const cfg = useBuilder((s) => s.cfg);
  const selected = useBuilder((s) => s.selected);
  const placing = useBuilder((s) => s.placing);
  const { addSticker, updateSticker, removeSticker, select, setPlacing, setShot } = useBuilder.getState();
  const [shape, setShape] = useState<StickerShape>("bolt");
  const [color, setColor] = useState(STICKER_COLORS[2]);
  const [text, setText] = useState("Nadaloka");
  const sel = cfg.stickers.find((s) => s.uid === selected) ?? null;
  const full = cfg.stickers.length >= MAX_STICKERS;

  return (
    <>
      <Group title="Bentuk stiker">
        <div className="shapes" role="group" aria-label="Bentuk stiker">
          {STICKER_SHAPES.map((s) => (
            <button
              key={s.id}
              type="button"
              className="shape"
              aria-pressed={shape === s.id}
              aria-label={s.name}
              title={s.name}
              onClick={() => setShape(s.id)}
            >
              <StickerGlyph shape={s.id} />
            </button>
          ))}
        </div>
        {shape === "text" && (
          <label className="field">
            <span>Teks stiker</span>
            <input
              type="text"
              value={text}
              maxLength={14}
              onChange={(e) => setText(e.target.value)}
            />
          </label>
        )}
        <div className="dots" role="group" aria-label="Warna stiker">
          {STICKER_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className="swatch swatch--sm"
              aria-pressed={color === c}
              aria-label={`Warna ${c}`}
              onClick={() => setColor(c)}
              style={{ background: c }}
            />
          ))}
        </div>
        <button
          type="button"
          className="btn btn--solid btn--sm"
          disabled={full}
          onClick={() => {
            addSticker({ shape, color, text });
            setShot("body");
          }}
        >
          {full ? `Maksimal ${MAX_STICKERS} stiker` : `Tambah stiker, +${rupiah(STICKER_PRICE)}`}
        </button>
      </Group>

      <Group title={`Stiker di badan (${cfg.stickers.length})`}>
        {cfg.stickers.length === 0 && (
          <p className="panel__empty">Belum ada stiker. Pilih bentuk lalu tambahkan.</p>
        )}
        <ul className="stickers">
          {cfg.stickers.map((s) => (
            <li key={s.uid}>
              <button
                type="button"
                className="sticker-row"
                aria-pressed={selected === s.uid}
                onClick={() => select(s.uid)}
              >
                <span style={{ color: s.color }} className="sticker-row__glyph">
                  <StickerGlyph shape={s.shape} />
                </span>
                <span>{STICKER_SHAPES.find((x) => x.id === s.shape)?.name}</span>
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Hapus stiker"
                onClick={() => removeSticker(s.uid)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
        {sel && (
          <div className="sticker-edit">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              aria-pressed={placing}
              onClick={() => setPlacing(!placing)}
              data-active={placing}
            >
              {placing ? "Selesai menempel" : "Seret di badan untuk memindah"}
            </button>
            <label className="range">
              <span>Ukuran</span>
              <input
                type="range"
                min={0.04}
                max={0.2}
                step={0.002}
                value={sel.scale}
                onChange={(e) => updateSticker(sel.uid, { scale: +e.target.value })}
              />
            </label>
            <label className="range">
              <span>Putar</span>
              <input
                type="range"
                min={-180}
                max={180}
                step={1}
                value={sel.rot}
                onChange={(e) => updateSticker(sel.uid, { rot: +e.target.value })}
              />
            </label>
            <div className="dots" role="group" aria-label="Warna stiker terpilih">
              {STICKER_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className="swatch swatch--sm"
                  aria-pressed={sel.color === c}
                  aria-label={`Warna ${c}`}
                  onClick={() => updateSticker(sel.uid, { color: c })}
                  style={{ background: c }}
                />
              ))}
            </div>
            {sel.shape === "text" && (
              <label className="field">
                <span>Teks</span>
                <input
                  type="text"
                  value={sel.text}
                  maxLength={14}
                  onChange={(e) => updateSticker(sel.uid, { text: e.target.value })}
                />
              </label>
            )}
          </div>
        )}
      </Group>
    </>
  );
}

export function Builder() {
  const root = useRef<HTMLDivElement>(null);
  const cfg = useBuilder((s) => s.cfg);
  const tab = useBuilder((s) => s.tab);
  const shot = useBuilder((s) => s.shot);
  const selected = useBuilder((s) => s.selected);
  const placing = useBuilder((s) => s.placing);
  const { setCfg, setTab, setShot, setKind, replace, updateSticker, setPlacing } =
    useBuilder.getState();
  const add = useCartStore((s) => s.add);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");

  /* muat dari tautan */
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const d = q.get("d");
    const slug = q.get("p");
    const f = q.get("f") ?? undefined;
    const kind = q.get("kind");
    if (d) {
      const c = decodeConfig(d);
      if (c) replace(c);
    } else if (slug) {
      const p = productBySlug(slug);
      if (p) replace(configFromProduct(p, f));
    } else if (kind === "bass") {
      replace({ ...DEFAULT_CONFIG, kind: "bass", pickups: "jj", body: "offset", finish: "mint" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(""), 2600);
    return () => clearTimeout(t);
  }, [note]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".studio__canvas, .panel", {
          autoAlpha: 0,
          y: 24,
          duration: 1,
          stagger: 0.12,
          ease: "expo.out",
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const handlers =
    placing && selected
      ? {
          onBodyDown: (x: number, y: number) => updateSticker(selected, { x, y }),
          onBodyMove: (x: number, y: number) => updateSticker(selected, { x, y }),
          onBodyUp: () => {},
        }
      : undefined;

  const lines = priceLines(cfg);
  const total = totalPrice(cfg);
  const bass = cfg.kind === "bass";
  const ac = cfg.body === "acoustic";

  const finishGroups = [
    { title: "Warna polos", type: "solid" },
    { title: "Metalik", type: "metallic" },
    { title: "Sunburst", type: "burst" },
    { title: "Serat kayu", type: "wood" },
  ];

  const share = async () => {
    const url = `${window.location.origin}/build?d=${encodeURIComponent(encodeConfig(cfg))}`;
    try {
      await navigator.clipboard.writeText(url);
      setNote("Tautan desain disalin");
    } catch {
      setNote("Tautan tidak bisa disalin");
    }
  };

  const randomize = () => {
    const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
    const bodies = BODY_OPTIONS.filter((b) => !(bass && b.id === "acoustic"));
    setCfg({
      body: pick(bodies).id,
      finish: pick(FINISHES).id,
      neck: pick(NECK_OPTIONS).id,
      fretboard: pick(FRETBOARD_OPTIONS).id,
      pickups: pick(PICKUP_OPTIONS[cfg.kind]).id,
      cover: pick(COVER_OPTIONS).id,
      guard: pick(GUARD_OPTIONS).id,
      hardware: pick(HARDWARE_OPTIONS).id,
      strings: pick(STRING_OPTIONS).id,
    } as Partial<GuitarConfig>);
  };

  const addToCart = () => {
    const f = finishById(cfg.finish);
    add({
      id: customId(),
      title: `Rakitan ${bass ? "bass" : "gitar"} ${BODY_OPTIONS.find((b) => b.id === cfg.body)?.name}`,
      sub: `${f.name}, ${cfg.stickers.length} stiker`,
      price: total,
      custom: true,
      cfg,
    });
    setNote("Masuk keranjang");
  };

  return (
    <div className="studio" ref={root}>
      <div className="studio__canvas">
        <Viewer
          cfg={cfg}
          shot={shot}
          handlers={handlers}
          placing={placing}
          front={placing}
          className="studio__gl"
        />
        <div className="studio__shots" role="group" aria-label="Sudut pandang">
          {SHOTS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="chip"
              aria-pressed={shot === s.id}
              onClick={() => setShot(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
        {placing && (
          <p className="studio__tip" role="status">
            Klik atau seret di badan gitar untuk memindahkan stiker
          </p>
        )}
      </div>

      <aside className="panel" aria-label="Pengaturan desain">
        <div className="panel__head">
          <div className="seg" role="radiogroup" aria-label="Jenis">
            {(["guitar", "bass"] as const).map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={cfg.kind === k}
                onClick={() => setKind(k)}
              >
                {k === "guitar" ? "Gitar" : "Bass"}
              </button>
            ))}
          </div>
          <div className="panel__tools">
            <button type="button" className="link-btn" onClick={randomize}>
              Acak
            </button>
            <button type="button" className="link-btn" onClick={() => replace({ ...DEFAULT_CONFIG, kind: cfg.kind, pickups: cfg.kind === "bass" ? "jj" : "sss", body: cfg.kind === "bass" ? "offset" : "contour" })}>
              Atur ulang
            </button>
          </div>
        </div>

        <div className="panel__tabs" role="tablist" aria-label="Bagian">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="panel-body"
              onClick={() => {
                setTab(t.id);
                if (t.id === "leher") setShot("neck");
                else if (t.id === "senar") setShot("head");
                else if (t.id === "stiker" || t.id === "pickup" || t.id === "bentuk" || t.id === "warna")
                  setShot(t.id === "stiker" || t.id === "pickup" ? "body" : "full");
                if (t.id !== "stiker") setPlacing(false);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="panel__body" role="tabpanel" id="panel-body" aria-labelledby={`tab-${tab}`}>
          {tab === "bentuk" && (
            <Group title="Bentuk badan">
              <Choice
                label="Bentuk badan"
                options={BODY_OPTIONS.filter((b) => !(bass && b.id === "acoustic"))}
                value={cfg.body}
                onChange={(id) => setCfg({ body: id as GuitarConfig["body"] })}
              />
            </Group>
          )}

          {tab === "warna" && (
            <>
              {finishGroups.map((g) => (
                <Group key={g.type} title={g.title}>
                  <div className="finish-grid" role="group" aria-label={g.title}>
                    {FINISHES.filter((f) => f.type === g.type).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className="finish"
                        aria-pressed={cfg.finish === f.id}
                        onClick={() => setCfg({ finish: f.id })}
                      >
                        <span className="finish__sw" style={{ background: swatchBackground(f) }} aria-hidden="true" />
                        <span className="finish__name">{f.name}</span>
                      </button>
                    ))}
                  </div>
                </Group>
              ))}
              <Group title="Lapisan akhir">
                <div className="seg seg--wide" role="radiogroup" aria-label="Lapisan akhir">
                  {GLOSS_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      role="radio"
                      aria-checked={cfg.gloss === o.id}
                      onClick={() => setCfg({ gloss: o.id as GuitarConfig["gloss"] })}
                    >
                      {o.name}
                    </button>
                  ))}
                </div>
              </Group>
            </>
          )}

          {tab === "leher" && (
            <>
              <Group title="Kayu leher">
                <ColorChips
                  label="Kayu leher"
                  options={NECK_OPTIONS}
                  value={cfg.neck}
                  onChange={(id) => setCfg({ neck: id })}
                />
              </Group>
              <Group title="Fretboard">
                <ColorChips
                  label="Fretboard"
                  options={FRETBOARD_OPTIONS}
                  value={cfg.fretboard}
                  onChange={(id) => setCfg({ fretboard: id })}
                />
              </Group>
            </>
          )}

          {tab === "pickup" && (
            <>
              {ac ? (
                <p className="panel__empty">
                  Gitar akustik tidak memakai pickup. Pilih bentuk lain untuk mengatur pickup.
                </p>
              ) : (
                <>
                  <Group title="Susunan pickup">
                    <Choice
                      label="Susunan pickup"
                      options={PICKUP_OPTIONS[cfg.kind]}
                      value={cfg.pickups}
                      onChange={(id) => setCfg({ pickups: id })}
                    />
                  </Group>
                  <Group title="Cover pickup">
                    <ColorChips
                      label="Cover pickup"
                      options={COVER_OPTIONS}
                      value={cfg.cover}
                      onChange={(id) => setCfg({ cover: id })}
                    />
                  </Group>
                  <Group title="Pickguard">
                    <ColorChips
                      label="Pickguard"
                      options={GUARD_OPTIONS}
                      value={cfg.guard}
                      onChange={(id) => setCfg({ guard: id })}
                    />
                  </Group>
                </>
              )}
            </>
          )}

          {tab === "hardware" && (
            <Group title="Warna hardware">
              <ColorChips
                label="Warna hardware"
                options={HARDWARE_OPTIONS}
                value={cfg.hardware}
                onChange={(id) => setCfg({ hardware: id })}
              />
              <p className="panel__note">Berlaku untuk jembatan, tuner, dan tutup knob.</p>
            </Group>
          )}

          {tab === "senar" && (
            <>
              <Group title="Warna dan bahan">
                <ColorChips
                  label="Senar"
                  options={STRING_OPTIONS}
                  value={cfg.strings}
                  onChange={(id) => setCfg({ strings: id })}
                />
              </Group>
              <Group title="Ketebalan">
                <Choice
                  label="Ketebalan senar"
                  options={GAUGE_OPTIONS}
                  value={cfg.gauge}
                  onChange={(id) => setCfg({ gauge: id })}
                />
              </Group>
            </>
          )}

          {tab === "stiker" && <StickerPanel />}
        </div>

        <div className="panel__foot">
          <button
            type="button"
            className="panel__total"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span>
              Total
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-open={open}>
                <path d="M6 15l6-6 6 6" />
              </svg>
            </span>
            <strong>{rupiah(total)}</strong>
          </button>
          {open && (
            <ul className="panel__lines">
              {lines.map((l) => (
                <li key={l.label}>
                  <span>{l.label}</span>
                  <span>{rupiah(l.price)}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="panel__actions">
            <button type="button" className="btn btn--solid" onClick={addToCart}>
              Tambah ke keranjang
            </button>
            <button type="button" className="btn btn--ghost" onClick={share}>
              Salin tautan
            </button>
          </div>
          <p className="panel__status" role="status" aria-live="polite">
            {note}
            {note === "Masuk keranjang" && (
              <>
                {" "}
                <Link href="/cart">Lihat keranjang</Link>
              </>
            )}
          </p>
        </div>
      </aside>
    </div>
  );
}
