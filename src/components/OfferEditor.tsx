"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { brl } from "@/lib/money";

export function OfferEditor({
  listingId,
  title,
  priceCents,
  stock,
}: {
  listingId: string;
  title: string;
  priceCents: number;
  stock: number;
}) {
  const router = useRouter();
  const [price, setPrice] = useState((priceCents / 100).toFixed(2).replace(".", ","));
  const [qty, setQty] = useState(String(stock));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/listings/${listingId}/offer`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ price, stock: Number(qty) }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Não foi possível salvar.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao salvar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="cardboard grid gap-3 rounded-md p-4 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
      <div>
        <div className="font-semibold">{title}</div>
        <div className="text-xs text-chrome">atual {brl(priceCents)} · {stock} un.</div>
      </div>
      <label className="text-[11px] uppercase tracking-widest text-chrome">
        Preço
        <input
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          className="mt-1 w-full border border-black/10 bg-white px-2 py-1.5 text-sm text-ink sm:w-28"
        />
      </label>
      <label className="text-[11px] uppercase tracking-widest text-chrome">
        Estoque
        <input
          value={qty}
          onChange={(event) => setQty(event.target.value)}
          className="mt-1 w-full border border-black/10 bg-white px-2 py-1.5 text-sm text-ink sm:w-20"
        />
      </label>
      <button
        type="submit"
        disabled={busy}
        className="bg-flame px-4 py-2 text-[11px] font-semibold uppercase tracking-widest text-cream disabled:opacity-60"
      >
        {busy ? "…" : "Salvar"}
      </button>
      {error ? <p className="text-sm text-flame sm:col-span-4">{error}</p> : null}
    </form>
  );
}
