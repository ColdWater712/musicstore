import type { Metadata } from "next";
import { Suspense } from "react";
import { Builder } from "@/components/build/Builder";
import { getProduct } from "@/lib/api";

export const metadata: Metadata = {
  title: "Studio rakit",
  description: "Rakit gitar atau bass sendiri: bentuk, warna, kayu, pickup, senar, dan stiker dalam 3D.",
};

export default async function Page(props: PageProps<"/build">) {
  const { p } = await props.searchParams;
  const preset = typeof p === "string" ? await getProduct(p) : null;
  return (
    <main id="main" className="studio-page">
      <Suspense fallback={null}>
        <Builder preset={preset} />
      </Suspense>
    </main>
  );
}
