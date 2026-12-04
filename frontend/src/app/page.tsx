import { Home } from "@/components/home/Home";
import { getProducts } from "@/lib/api";

export default async function Page() {
  return <Home products={await getProducts()} />;
}
