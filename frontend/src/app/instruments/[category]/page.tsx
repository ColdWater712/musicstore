import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InstrumentGrid } from "@/components/instruments/InstrumentGrid";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { getInstruments, getProducts } from "@/lib/api";
import { INSTRUMENT_COPY, isInstrumentKind } from "@/lib/instruments";
import { categoryKind } from "@/lib/catalog";

export async function generateMetadata(
  props: PageProps<"/instruments/[category]">,
): Promise<Metadata> {
  const { category } = await props.params;
  if (isInstrumentKind(category)) return { title: INSTRUMENT_COPY[category].title };
  return { title: category === "bass" ? "Bass" : "Gitar" };
}

export default async function Page(props: PageProps<"/instruments/[category]">) {
  const { category } = await props.params;
  if (isInstrumentKind(category)) {
    return <InstrumentGrid key={category} kind={category} items={await getInstruments(category)} />;
  }
  const kind = categoryKind(category);
  if (!kind) notFound();
  return <ProductGrid key={kind} kind={kind} products={await getProducts(kind)} />;
}
