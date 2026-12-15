import { CompareView } from "@/components/CompareView";
import { listProducts } from "@/lib/store";

export default async function ComparePage() {
  const products = await listProducts({});
  return <CompareView products={products} />;
}
