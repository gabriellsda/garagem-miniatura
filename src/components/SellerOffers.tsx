import Link from "next/link";
import { BuyButton } from "@/components/BuyButton";
import { brl } from "@/lib/money";
import type { SellerOffer } from "@/lib/products";

export function SellerOffers({
  offers,
  compact,
}: {
  offers: SellerOffer[];
  compact?: boolean;
}) {
  return (
    <ul className={compact ? "divide-y divide-black/5" : "divide-y divide-black/10"}>
      {offers.map((offer) => (
        <li
          key={offer.listingId}
          className={`flex items-center justify-between gap-3 ${compact ? "py-1.5" : "py-3"}`}
        >
          <Link href={`/lojas/${offer.seller_id}`} className="min-w-0 hover:text-flame">
            <div className={`truncate font-semibold ${compact ? "text-sm" : "text-base"}`}>
              {offer.seller_name}
            </div>
            {offer.seller_city && !compact ? (
              <div className="text-xs text-chrome">{offer.seller_city}</div>
            ) : null}
          </Link>
          <div className="flex shrink-0 items-center gap-3 text-right">
            <div>
              <div className={`font-display leading-none text-flame ${compact ? "text-lg" : "text-3xl"}`}>
                {brl(offer.price_cents)}
              </div>
              <div className="text-[11px] uppercase tracking-widest text-chrome">
                {offer.stock} un.
              </div>
            </div>
            {offer.stock < 1 ? (
              <span className="text-[11px] uppercase tracking-widest text-chrome">esgotado</span>
            ) : (
              <BuyButton listingId={offer.listingId} compact />
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
