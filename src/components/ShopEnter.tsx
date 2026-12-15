"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ShopEnter({ sellerId, name }: { sellerId: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function enter() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/shop/enter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sellerId }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Não foi possível entrar.");
      router.push("/minha-loja");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao entrar.");
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={enter}
        disabled={busy}
        className="bg-asphalt px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-lemon disabled:opacity-60"
      >
        {busy ? "…" : `Entrar como ${name}`}
      </button>
      {error ? <p className="mt-1 text-[11px] text-flame">{error}</p> : null}
    </div>
  );
}
