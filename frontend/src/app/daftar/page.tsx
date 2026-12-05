import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/account/AuthForm";
import { Footer } from "@/components/Footer";
import { safeNext } from "@/lib/orders";
import { getUser } from "@/lib/session";

export const metadata: Metadata = { title: "Buat akun" };

export default async function Page({ searchParams }: PageProps<"/daftar">) {
  const next = safeNext((await searchParams).next);
  if (await getUser()) redirect(next);
  return (
    <>
      <AuthForm mode="daftar" next={next} />
      <Footer />
    </>
  );
}
