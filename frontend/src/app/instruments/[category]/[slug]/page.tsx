import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductPage } from "@/components/shop/ProductPage";
import { getProduct, getProducts } from "@/lib/api";

export async function generateMetadata(
  props: PageProps<"/instruments/[category]/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const p = await getProduct(slug);
  return p ? { title: `${p.brand} ${p.name}`, description: p.summary } : {};
}

export default async function Page(props: PageProps<"/instruments/[category]/[slug]">) {
  const { category, slug } = await props.params;
  const p = await getProduct(slug);
  if (!p || p.kind !== category) notFound();
  const others = (await getProducts(p.kind)).filter((o) => o.slug !== p.slug).slice(0, 3);
  return <ProductPage key={p.slug} product={p} others={others} />;
}
