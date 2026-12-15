"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PublicPay({ code }: { code: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function pay() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/checkout/pay", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Falha.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha.");
      setBusy(false);
    }
  }
  return (
    <div>
      <button type="button" disabled={busy} onClick={() => void pay()} className="bg-flame px-4 py-3 text-sm uppercase tracking-widest text-cream">
        {busy ? "…" : "Pagar agora (amostra)"}
      </button>
      {error ? <p className="mt-2 text-sm text-flame">{error}</p> : null}
    </div>
  );
}
