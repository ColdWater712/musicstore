import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductPage } from "@/components/shop/ProductPage";
import { PRODUCTS, productBySlug } from "@/lib/catalog";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ category: p.kind, slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata(
  props: PageProps<"/instruments/[category]/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const p = productBySlug(slug);
  return p ? { title: `${p.brand} ${p.name}`, description: p.summary } : {};
}

export default async function Page(props: PageProps<"/instruments/[category]/[slug]">) {
  const { slug } = await props.params;
  const p = productBySlug(slug);
  if (!p) notFound();
  return <ProductPage product={p} />;
}
