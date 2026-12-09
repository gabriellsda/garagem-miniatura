"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function SimulatedPay({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/orders/${orderId}/simulate-pay`, { method: "POST" });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Pagamento não autorizado.");
      router.push(`/pedido/${orderId}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha.");
      setBusy(false);
    }
  }

  return (
    <div className="mt-6 space-y-3">
      <button
        type="button"
        onClick={pay}
        disabled={busy}
        className="w-full bg-asphalt px-4 py-3 font-semibold uppercase tracking-[0.16em] text-lemon disabled:opacity-60"
      >
        {busy ? "Retendo valor…" : "Pagar e reter na custódia"}
      </button>
      {error ? <p className="text-sm text-flame">{error}</p> : null}
    </div>
  );
}
