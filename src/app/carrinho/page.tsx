import { CartView } from "@/components/CartView";
import { expectedDate, SAMPLE_BUYER } from "@/lib/market";
import { listListings } from "@/lib/store";

export default async function CartPage() {
  const listings = await listListings({});
  return <CartView listings={listings} defaultBuyer={SAMPLE_BUYER} expected={expectedDate()} />;
}
