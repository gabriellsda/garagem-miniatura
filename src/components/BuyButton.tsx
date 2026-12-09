"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function BuyButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function buy() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ listingId }),
      });
      const payload = (await response.json()) as { error?: string; checkoutUrl?: string; orderId?: string };
      if (!response.ok || !payload.checkoutUrl) {
        throw new Error(payload.error || "Não foi possível iniciar o pagamento.");
      }
      router.push(payload.checkoutUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha no checkout.");
      setBusy(false);
    }
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={buy}
        disabled={busy}
        className="w-full bg-flame px-4 py-3 font-semibold uppercase tracking-[0.16em] text-cream disabled:opacity-60"
      >
        {busy ? "Abrindo intermediador…" : "Comprar com proteção"}
      </button>
      {error ? <p className="mt-2 text-sm text-flame">{error}</p> : null}
    </div>
  );
}
