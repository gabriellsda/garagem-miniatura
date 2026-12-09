"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function RestockForm({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/listings/${listingId}/entrada`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          quantity: Number(form.get("quantity")),
          note: String(form.get("note") ?? ""),
        }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Falha na entrada.");
      formEl.reset();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha na entrada.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-2">
      <label className="text-[11px] uppercase tracking-widest text-chrome">
        Qtd
        <input
          name="quantity"
          type="number"
          min={1}
          max={99}
          defaultValue={1}
          required
          className="mt-1 w-16 border border-black/10 bg-cream px-2 py-1.5 text-sm text-ink"
        />
      </label>
      <label className="min-w-[10rem] flex-1 text-[11px] uppercase tracking-widest text-chrome">
        Nota
        <input
          name="note"
          placeholder="Compra, lote, troca…"
          className="mt-1 w-full border border-black/10 bg-cream px-2 py-1.5 text-sm text-ink"
        />
      </label>
      <button
        disabled={busy}
        className="bg-asphalt px-3 py-2 text-[11px] font-semibold uppercase tracking-widest text-lemon disabled:opacity-60"
      >
        {busy ? "…" : "Entrada"}
      </button>
      {error ? <p className="w-full text-xs text-flame">{error}</p> : null}
    </form>
  );
}
