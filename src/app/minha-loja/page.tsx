import { headers } from "next/headers";
import Link from "next/link";
import { OfferEditor } from "@/components/OfferEditor";
import { ShopEnter } from "@/components/ShopEnter";
import { SAMPLE_SELLERS } from "@/lib/seed-data";
import { activeShop } from "@/lib/shop-session";
import { listListings } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";

export default async function MyShopPage() {
  const viewer = await optionalViewer(headers());
  const shop = activeShop(viewer);
  if (!shop) {
    return (
      <div className="space-y-5">
        <h1 className="font-display text-4xl leading-none sm:text-5xl">Minha loja</h1>
        <p className="text-sm text-ink/70">Amostra: entre como Schubert ou Addario para ver preço e estoque da loja.</p>
        <div className="flex flex-wrap gap-3">
          {SAMPLE_SELLERS.map((seller) => (
            <ShopEnter key={seller.id} sellerId={seller.id} name={seller.name} />
          ))}
        </div>
      </div>
    );
  }

  const listings = await listListings({ sellerId: shop.id });
  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] uppercase tracking-widest text-chrome">loja</p>
        <h1 className="font-display text-4xl leading-none sm:text-5xl">{shop.name}</h1>
        <p className="mt-1 text-sm text-ink/70">Preço e estoque de cada miniatura. Amostra — sem Mercado Pago.</p>
      </div>
      {listings.length === 0 ? (
        <p className="text-chrome">Nenhuma peça nesta loja.</p>
      ) : (
        <div className="space-y-3">
          {listings.map((listing) => (
            <OfferEditor
              key={listing.id}
              listingId={listing.id}
              title={listing.title}
              priceCents={listing.price_cents}
              stock={listing.stock}
            />
          ))}
        </div>
      )}
      <Link href={`/lojas/${shop.id}`} className="block text-xs uppercase tracking-widest text-chrome hover:text-flame">
        Ver a loja pública
      </Link>
    </div>
  );
}
