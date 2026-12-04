// Bentuk data yang dikirim API. Samakan dengan `Product` di frontend/src/lib/catalog.ts.
export type Kind = "guitar" | "bass";
export type BodyId = "contour" | "singlecut" | "offset" | "acoustic";

export type Product = {
  slug: string;
  kind: Kind;
  brand: string;
  name: string;
  line: string;
  summary: string;
  body: BodyId;
  pickups: string;
  neck: string;
  fretboard: string;
  hardware: string;
  guard: string;
  cover: string;
  price: number;
  finishes: string[];
  specs: [string, string][];
};

// Samakan dengan `Instrument` di frontend/src/lib/instruments.ts.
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
