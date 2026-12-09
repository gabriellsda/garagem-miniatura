import Link from "next/link";
import { Diecast } from "@/components/Diecast";
import { labelOf, CONDITIONS, RARITIES, type Listing } from "@/lib/catalog";
import { brl } from "@/lib/money";

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      href={`/carros/${listing.id}`}
      className="cardboard group flex flex-col overflow-hidden rounded-md transition hover:-translate-y-0.5"
    >
      <div className="relative px-3 pt-4" style={{ background: listing.color + "22" }}>
        {listing.sample ? (
          <span className="badge absolute left-3 top-3 bg-asphalt text-lemon">amostra</span>
        ) : null}
        <span className="badge absolute right-3 top-3 bg-white/90 text-ink">
          {labelOf(RARITIES, listing.rarity)}
        </span>
        <Diecast
          color={listing.color}
          accent={listing.accent}
          silhouette={listing.silhouette}
          rarity={listing.rarity}
          className="h-28 w-full"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="text-[11px] uppercase tracking-[0.16em] text-chrome">
          {listing.series} · {listing.year}
        </div>
        <h2 className="font-display text-2xl leading-none">{listing.title}</h2>
        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            <div className="font-display text-3xl leading-none text-flame">{brl(listing.price_cents)}</div>
            <div className="text-xs text-chrome">
              {labelOf(CONDITIONS, listing.condition)}
              {listing.seller_city ? ` · ${listing.seller_city}` : ""}
              {` · ${listing.stock} un.`}
            </div>
          </div>
          <span className="text-xs uppercase tracking-widest text-ink/50 group-hover:text-flame">
            ver peça
          </span>
        </div>
      </div>
    </Link>
  );
}
