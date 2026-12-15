"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { MOVE_REASONS, REASON_LABEL } from "@/lib/market";

export function RestockForm({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [kind, setKind] = useState<"entrada" | "saida" | "ajuste">("entrada");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/listings/${listingId}/movimento`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind,
          reason: String(form.get("reason") ?? ""),
          quantity: Number(form.get("quantity")),
          note: String(form.get("note") ?? ""),
        }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Falha no movimento.");
      formEl.reset();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha no movimento.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-2">
      <label className="text-[11px] uppercase tracking-widest text-chrome">
        Tipo
        <select
          value={kind}
          onChange={(event) => setKind(event.target.value as typeof kind)}
          className="mt-1 border border-black/10 bg-cream px-2 py-1.5 text-sm text-ink"
        >
          <option value="entrada">Entrada</option>
          <option value="saida">Saída</option>
          <option value="ajuste">Ajuste</option>
        </select>
      </label>
      <label className="text-[11px] uppercase tracking-widest text-chrome">
        Motivo
        <select name="reason" className="mt-1 border border-black/10 bg-cream px-2 py-1.5 text-sm text-ink">
          {MOVE_REASONS[kind].map((reason) => (
            <option key={reason} value={reason}>
              {REASON_LABEL[reason]}
            </option>
          ))}
        </select>
      </label>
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
      <label className="min-w-[8rem] flex-1 text-[11px] uppercase tracking-widest text-chrome">
        Nota
        <input
          name="note"
          placeholder="opcional"
          className="mt-1 w-full border border-black/10 bg-cream px-2 py-1.5 text-sm text-ink"
        />
      </label>
      <button
        disabled={busy}
        className="bg-asphalt px-3 py-2 text-[11px] font-semibold uppercase tracking-widest text-lemon disabled:opacity-60"
      >
        {busy ? "…" : "Registrar"}
      </button>
      {error ? <p className="w-full text-xs text-flame">{error}</p> : null}
    </form>
  );
}
