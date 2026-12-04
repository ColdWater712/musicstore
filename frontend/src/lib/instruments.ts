// Alat musik selain gitar dan bass. Samakan dengan `Instrument` di backend/src/types.ts.
export type InstrumentKind = "ukulele" | "keyboard" | "drum";

export type Instrument = {
  slug: string;
  kind: InstrumentKind;
  brand: string;
  name: string;
  line: string;
  summary: string;
  price: number;
  finishes: string[];
  specs: [string, string][];
};

export const INSTRUMENT_COPY: Record<
  InstrumentKind,
  { title: string; heading: string; lede: string }
> = {
  ukulele: {
    title: "Ukulele",
    heading: "Ukulele yang ringan dibawa",
    lede: "Empat senar nilon dan badan kecil. Geser untuk memutar, klik warna untuk menggantinya.",
  },
  keyboard: {
    title: "Keyboard",
    heading: "Keyboard untuk kamar sampai panggung",
    lede: "Tuts, layar, dan kenop dalam satu papan. Putar untuk melihat tiap sisinya.",
  },
  drum: {
    title: "Drum",
    heading: "Drum kit lengkap dengan simbal",
    lede: "Bass drum, snare, tom, dan simbal dalam satu set. Ganti warna cangkangnya sesukamu.",
  },
};

export const isInstrumentKind = (s: string): s is InstrumentKind =>
  s === "ukulele" || s === "keyboard" || s === "drum";
