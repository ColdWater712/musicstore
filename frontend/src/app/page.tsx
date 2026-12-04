import { Home } from "@/components/home/Home";
import { getInstruments, getProducts } from "@/lib/api";

export default async function Page() {
  const [products, instruments] = await Promise.all([getProducts(), getInstruments()]);
  return <Home products={products} instruments={instruments} />;
}
