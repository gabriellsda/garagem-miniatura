import Link from "next/link";
import { ShopEnter } from "@/components/ShopEnter";
import { listShops } from "@/lib/store";

export default async function ShopsPage() {
  const shops = await listShops();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-4xl leading-none sm:text-5xl">Lojas</h1>
        <p className="mt-1 text-sm text-ink/70">Cada loja vende as mesmas miniaturas 1:64, com preço e estoque próprios.</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {shops.map((shop) => (
          <li key={shop.id} className="cardboard flex items-center justify-between gap-3 rounded-md p-4">
            <div>
              <Link href={`/lojas/${shop.id}`} className="font-display text-3xl leading-none hover:text-flame">
                {shop.name}
              </Link>
              <div className="mt-1 text-xs text-chrome">
                {shop.city} · {shop.offers} peças · {shop.stock} un.
              </div>
            </div>
            <ShopEnter sellerId={shop.id} name={shop.name} />
          </li>
        ))}
      </ul>
    </div>
  );
}
