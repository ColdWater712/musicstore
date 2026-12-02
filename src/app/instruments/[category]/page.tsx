import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { categoryKind } from "@/lib/catalog";

export function generateStaticParams() {
  return [{ category: "guitar" }, { category: "bass" }];
}

export const dynamicParams = false;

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
  return <ProductGrid kind={kind} />;
}
