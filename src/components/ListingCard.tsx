import Link from "next/link";
import { Diecast } from "@/components/Diecast";
import { BuyButton } from "@/components/BuyButton";
import { labelOf, RARITIES } from "@/lib/catalog";
import { brl } from "@/lib/money";
import type { Product } from "@/lib/products";

export function ListingCard({ product }: { product: Product }) {
  return (
    <article className="cardboard flex flex-col overflow-hidden rounded-md">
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
        <div className="space-y-1 px-3 pt-3">
          <div className="text-[10px] uppercase tracking-[0.14em] text-chrome">
            {product.series} · {product.year}
          </div>
          <h2 className="font-display text-xl leading-none group-hover:text-flame">{product.title}</h2>
          <div className="font-display text-2xl leading-none text-flame">
            {brl(product.price_cents)}
            <span className="ml-1 text-[10px] font-sans font-normal uppercase tracking-widest text-chrome">
              a partir
            </span>
          </div>
        </div>
      </Link>
      <ul className="mt-auto divide-y divide-black/5 px-3 py-2">
        {product.offers.map((offer) => (
          <li key={offer.listingId} className="flex items-center justify-between gap-2 py-2">
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">{offer.seller_name}</div>
              <div className="font-display text-lg leading-none text-flame">{brl(offer.price_cents)}</div>
            </div>
            <BuyButton listingId={offer.listingId} compact />
          </li>
        ))}
      </ul>
    </article>
  );
}
