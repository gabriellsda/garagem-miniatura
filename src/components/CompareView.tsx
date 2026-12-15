"use client";

import Link from "next/link";
import { useCart } from "@/components/CartClient";
import { yearLotLabel } from "@/lib/catalog";
import { brl } from "@/lib/money";
import type { Product } from "@/lib/products";

export function CompareView({ products }: { products: Product[] }) {
  const { compare, toggleCompare } = useCart();
  const rows = compare.map((id) => products.find((product) => product.id === id)).filter(Boolean) as Product[];
  return (
    <div className="space-y-5">
      <h1 className="font-display text-4xl sm:text-5xl">Comparar</h1>
      {rows.length === 0 ? <p className="text-chrome">Marque miniaturas no catálogo para ver lado a lado.</p> : null}
      <div className="grid gap-3 md:grid-cols-2">
        {rows.map((product) => (
          <article key={product.id} className="cardboard rounded-md p-4">
            <Link href={`/carros/${product.id}`} className="font-display text-3xl leading-none hover:text-flame">
              {product.title}
            </Link>
            <p className="mt-1 text-xs text-chrome">
              {product.series} · {yearLotLabel(product.year, product.lot)}
            </p>
            <p className="mt-3 font-display text-3xl text-flame">{brl(product.price_cents)}</p>
            <p className="text-sm">{product.offers.length} lojas</p>
            <button type="button" onClick={() => toggleCompare(product.id)} className="mt-3 text-xs uppercase tracking-widest text-chrome">
              Tirar
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
