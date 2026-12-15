"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function ReviewForm({ sellerId }: { sellerId: string }) {
  const router = useRouter();
  const [rating, setRating] = useState("5");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sellerId, rating: Number(rating), text }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Entre na conta para avaliar.");
      setText("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-2">
      <div className="flex gap-2">
        <select value={rating} onChange={(event) => setRating(event.target.value)} className="border border-black/10 px-2 py-1.5 text-sm">
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n} ★
            </option>
          ))}
        </select>
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Como foi a compra"
          className="flex-1 border border-black/10 px-3 py-1.5 text-sm"
        />
        <button disabled={busy} className="bg-asphalt px-3 py-1.5 text-[11px] uppercase tracking-widest text-lemon">
          Publicar
        </button>
      </div>
      {error ? <p className="text-xs text-flame">{error}</p> : null}
    </form>
  );
}
