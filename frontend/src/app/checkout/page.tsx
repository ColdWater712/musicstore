import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { CheckoutForm } from "@/components/shop/CheckoutForm";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Checkout" };

export default async function Page() {
  const user = await requireUser("/checkout");
  return (
    <>
      <CheckoutForm user={user} />
      <Footer />
    </>
  );
}
