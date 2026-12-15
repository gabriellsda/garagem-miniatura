import Link from "next/link";
import { Diecast } from "@/components/Diecast";
import { copiesLabel, brlRange } from "@/lib/money";
import type { Product } from "@/lib/products";

export function LotCarRow({ product }: { product: Product }) {
  return (
    <Link
      href={`/carros/${product.id}`}
      className="cardboard flex items-center gap-3 rounded-md p-3 hover:text-flame"
    >
      <div className="w-24 shrink-0 px-1" style={{ background: product.color + "22" }}>
        <Diecast
          color={product.color}
          accent={product.accent}
          silhouette={product.silhouette}
          rarity={product.rarity}
          className="h-14 w-full"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-display text-2xl leading-none">{product.title}</div>
        <div className="mt-0.5 truncate text-[11px] uppercase tracking-widest text-chrome">
          {product.series}
        </div>
      </div>
      <div className="shrink-0 text-right">
        <div className="text-xs text-chrome">{copiesLabel(product.copies)}</div>
        <div className="font-semibold leading-tight">{brlRange(product.price_cents, product.max_cents)}</div>
      </div>
    </Link>
  );
}
