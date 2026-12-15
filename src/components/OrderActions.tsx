"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  orderId: string;
  role: "buyer" | "seller" | "admin";
  status: string;
};

export function OrderActions({ orderId, role, status }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  async function post(path: string, body?: Record<string, string>) {
    setBusy(path);
    setError("");
    try {
      const response = await fetch(path, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: body ? JSON.stringify(body) : "{}",
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Não foi possível concluir.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-4">
      {role === "seller" && (status === "held" || status === "packing") ? (
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            void post(`/api/orders/${orderId}/ship`, {
              trackingCode: String(form.get("trackingCode") ?? ""),
              carrier: String(form.get("carrier") ?? ""),
            });
          }}
        >
          <input name="carrier" placeholder="Correios, Jadlog…" className="w-full border border-black/10 bg-cream px-3 py-2 text-sm" />
          <input name="trackingCode" placeholder="Código de rastreio" className="w-full border border-black/10 bg-cream px-3 py-2 text-sm" />
          <button disabled={!!busy} className="bg-asphalt px-4 py-2 text-sm uppercase tracking-widest text-lemon">
            Marcar enviado
          </button>
        </form>
      ) : null}

      {role === "buyer" && (status === "held" || status === "shipped") ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            disabled={!!busy}
            onClick={() => post(`/api/orders/${orderId}/confirm`)}
            className="bg-flame px-4 py-2 text-sm uppercase tracking-widest text-cream"
          >
            Confirmar recebimento
          </button>
          <form
            className="flex flex-1 gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              void post(`/api/orders/${orderId}/dispute`, {
                reason: String(form.get("reason") ?? ""),
              });
            }}
          >
            <input
              name="reason"
              required
              placeholder="Motivo da disputa"
              className="flex-1 border border-black/10 bg-cream px-3 py-2 text-sm"
            />
            <button disabled={!!busy} className="border border-flame px-3 py-2 text-sm text-flame">
              Disputa
            </button>
          </form>
        </div>
      ) : null}

      {role === "buyer" && status === "pending_payment" ? (
        <button
          disabled={!!busy}
          onClick={() => post(`/api/orders/${orderId}/cancel`)}
          className="border border-black/20 px-4 py-2 text-sm"
        >
          Cancelar pedido
        </button>
      ) : null}

      {role === "admin" && status === "disputed" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              void post(`/api/orders/${orderId}/resolve`, {
                decision: "release",
                note: String(form.get("note") ?? ""),
              });
            }}
          >
            <input name="note" placeholder="Nota da decisão" className="mb-2 w-full border border-black/10 bg-cream px-3 py-2 text-sm" />
            <button className="w-full bg-asphalt px-4 py-2 text-sm uppercase tracking-widest text-lemon">
              Liberar vendedor
            </button>
          </form>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              void post(`/api/orders/${orderId}/resolve`, {
                decision: "refund",
                note: String(form.get("note") ?? ""),
              });
            }}
          >
            <input name="note" placeholder="Nota da decisão" className="mb-2 w-full border border-black/10 bg-cream px-3 py-2 text-sm" />
            <button className="w-full border border-flame px-4 py-2 text-sm uppercase tracking-widest text-flame">
              Reembolsar comprador
            </button>
          </form>
        </div>
      ) : null}

      {error ? <p className="text-sm text-flame">{error}</p> : null}
    </div>
  );
}
