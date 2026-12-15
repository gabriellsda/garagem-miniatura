import Link from "next/link";
import { ShopEnter } from "@/components/ShopEnter";
import { listShops, reviewSummary, sellerMeta } from "@/lib/store";

export default async function ShopsPage() {
  const shops = await listShops();
  const withNotes = await Promise.all(
    shops.map(async (shop) => ({ ...shop, reviews: await reviewSummary(shop.id), meta: sellerMeta(shop.id) })),
  );
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-4xl leading-none sm:text-5xl">Lojas</h1>
        <p className="mt-1 text-sm text-ink/70">Cada loja vende as mesmas miniaturas 1:64, com preço e estoque próprios.</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {withNotes.map((shop) => (
          <li key={shop.id} className="cardboard flex items-center justify-between gap-3 rounded-md p-4">
            <div>
              <Link href={`/lojas/${shop.id}`} className="font-display text-3xl leading-none hover:text-flame">
                {shop.name}
              </Link>
              <div className="mt-1 text-xs text-chrome">
                {shop.city} · {shop.offers} peças · {shop.stock} un.
                {shop.reviews.count
                  ? ` · ${shop.reviews.average.toFixed(1)} ★ (${shop.reviews.count})`
                  : ""}
              </div>
              {shop.meta?.about ? <p className="mt-2 max-w-sm text-sm text-ink/70">{shop.meta.about}</p> : null}
            </div>
            <ShopEnter sellerId={shop.id} name={shop.name} />
          </li>
        ))}
      </ul>
    </div>
  );
}
