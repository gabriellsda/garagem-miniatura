"use client";

import { useCart } from "@/components/CartClient";

export function AddToCart({ listingId, stock, compact }: { listingId: string; stock: number; compact?: boolean }) {
  const { items, add } = useCart();
  const inCart = items.some((item) => item.listingId === listingId);
  if (stock < 1) {
    return <span className="text-[11px] uppercase tracking-widest text-chrome">esgotado</span>;
  }
  return (
    <button
      type="button"
      onClick={() => add(listingId, stock)}
      className={
        compact
          ? "bg-flame px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-cream"
          : "w-full bg-flame px-4 py-3 font-semibold uppercase tracking-[0.16em] text-cream"
      }
    >
      {inCart ? "No carrinho" : compact ? "Carrinho" : "Adicionar ao carrinho"}
    </button>
  );
}

export function CompareToggle({ productId }: { productId: string }) {
  const { compare, toggleCompare } = useCart();
  const on = compare.includes(productId);
  return (
    <button
      type="button"
      onClick={() => toggleCompare(productId)}
      className="text-[11px] uppercase tracking-widest text-chrome hover:text-flame"
    >
      {on ? "Na comparação" : "Comparar"}
    </button>
  );
}
