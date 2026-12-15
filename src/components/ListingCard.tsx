import Link from "next/link";
import { CompareToggle } from "@/components/AddToCart";
import { Diecast } from "@/components/Diecast";
import { SellerOffers } from "@/components/SellerOffers";
import { labelOf, RARITIES, yearLotLabel } from "@/lib/catalog";
import { brlRange, copiesLabel } from "@/lib/money";
import type { Product } from "@/lib/products";

export function ListingCard({ product }: { product: Product }) {
  return (
    <article className="cardboard grid overflow-hidden rounded-md sm:grid-cols-[minmax(0,1fr)_minmax(14rem,16rem)]">
      <div>
        <Link href={`/carros/${product.id}`} className="group block">
          <div className="relative px-3 pt-4" style={{ background: product.color + "22" }}>
            {product.sample ? (
              <span className="badge absolute left-3 top-3 bg-asphalt text-lemon">amostra</span>
            ) : null}
            <span className="badge absolute right-3 top-3 bg-white/90 text-ink">
              {labelOf(RARITIES, product.rarity)}
            </span>
            <Diecast
              color={product.color}
              accent={product.accent}
              silhouette={product.silhouette}
              rarity={product.rarity}
              className="h-24 w-full"
            />
          </div>
          <div className="space-y-1 p-3">
            <div className="text-[10px] uppercase tracking-[0.14em] text-chrome">
              {product.series} · {yearLotLabel(product.year, product.lot)}
            </div>
            <h2 className="font-display text-xl leading-none group-hover:text-flame">{product.title}</h2>
            <div className="text-[11px] text-chrome">
              {copiesLabel(product.copies)} · {brlRange(product.price_cents, product.max_cents)}
            </div>
          </div>
        </Link>
        <div className="px-3 pb-2">
          <CompareToggle productId={product.id} />
        </div>
      </div>
      <div className="border-t border-black/5 bg-white/60 px-3 py-2 sm:border-l sm:border-t-0">
        <div className="mb-1 text-[10px] uppercase tracking-widest text-chrome">lojas</div>
        <SellerOffers offers={product.offers} compact />
      </div>
    </article>
  );
}
