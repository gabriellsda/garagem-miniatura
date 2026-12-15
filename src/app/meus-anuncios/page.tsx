import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ListingCard } from "@/components/ListingCard";
import { listingsToProducts } from "@/lib/products";
import { listListings } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";

export default async function MyListingsPage() {
  const viewer = await optionalViewer(headers());
  if (!viewer) redirect("/");
  const products = listingsToProducts(await listListings({ sellerId: viewer.sub }));
  return (
    <div className="space-y-6">
      <h1 className="font-display text-5xl">Meus anúncios</h1>
      {products.length === 0 ? (
        <p className="text-chrome">Você ainda não publicou nenhuma peça.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ListingCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
