import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { getProducts } from "@/lib/api";
import { categoryKind } from "@/lib/catalog";

export async function generateMetadata(
  props: PageProps<"/instruments/[category]">,
): Promise<Metadata> {
  const { category } = await props.params;
  return { title: category === "bass" ? "Bass" : "Gitar" };
}

export default async function Page(props: PageProps<"/instruments/[category]">) {
  const { category } = await props.params;
  const kind = categoryKind(category);
  if (!kind) notFound();
  return <ProductGrid key={kind} kind={kind} products={await getProducts(kind)} />;
}
