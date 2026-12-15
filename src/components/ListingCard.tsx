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
          className="h-24 w-full"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="text-[10px] uppercase tracking-[0.14em] text-chrome">
          {listing.series} · {listing.year}
        </div>
        <h2 className="font-display text-xl leading-none">{listing.title}</h2>
        <div className="text-xs font-semibold text-ink">{listing.seller_name ?? "Colecionador"}</div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            <div className="font-display text-3xl leading-none text-flame">{brl(listing.price_cents)}</div>
            <div className="text-[11px] text-chrome">{labelOf(CONDITIONS, listing.condition)}</div>
          </div>
          <span className="bg-flame px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-cream group-hover:bg-asphalt group-hover:text-lemon">
            Comprar
          </span>
        </div>
      </div>
    </Link>
  );
}
