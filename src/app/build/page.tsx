import type { Metadata } from "next";
import { Suspense } from "react";
import { Builder } from "@/components/build/Builder";

export const metadata: Metadata = {
  title: "Studio rakit",
  description: "Rakit gitar atau bass sendiri: bentuk, warna, kayu, pickup, senar, dan stiker dalam 3D.",
};

export default function Page() {
  return (
    <main id="main" className="studio-page">
      <Suspense fallback={null}>
        <Builder />
      </Suspense>
    </main>
  );
}
