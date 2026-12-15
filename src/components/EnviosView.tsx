"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { StatusPill } from "@/components/StatusPill";
import type { Order } from "@/lib/catalog";
import { brl } from "@/lib/money";

export function EnviosView({ shopName, orders, query }: { shopName: string; orders: Order[]; query: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const groups = useMemo(() => {
    const map = new Map<string, Order[]>();
    for (const order of orders) {
      const key = order.buyer_name || order.buyer_id;
      const list = map.get(key) ?? [];
      list.push(order);
      map.set(key, list);
    }
    return [...map.entries()];
  }, [orders]);

  async function setStatus(orderId: string, status: string, extra?: { trackingCode?: string; carrier?: string }) {
    setBusy(orderId + status);
    setError("");
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status, ...extra }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Falha.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] uppercase tracking-widest text-chrome">{shopName}</p>
        <h1 className="font-display text-4xl sm:text-5xl">Envios</h1>
        <p className="mt-1 text-sm text-ink/70">Agrupados pelo comprador. Estoque sai em a separar.</p>
      </div>
      <form className="flex gap-2" method="get">
        <input
          name="q"
          defaultValue={query}
          placeholder="Nome, rastreio, endereço, GM-####"
          className="flex-1 border border-black/10 px-3 py-2 text-sm"
        />
        <button className="bg-asphalt px-4 py-2 text-xs uppercase tracking-widest text-lemon">Buscar</button>
      </form>
      {error ? <p className="text-sm text-flame">{error}</p> : null}
      {groups.length === 0 ? <p className="text-chrome">Nenhum envio nesta loja.</p> : null}
      {groups.map(([buyer, rows]) => (
        <section key={buyer} className="cardboard space-y-3 rounded-md p-4">
          <h2 className="font-display text-3xl">{buyer}</h2>
          <p className="text-xs text-chrome">{rows[0]?.address} · {rows[0]?.buyer_city}</p>
          {rows.map((order) => (
            <article key={order.id} className="border-t border-black/5 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Link href={`/pedido/${order.public_code || order.id}`} className="font-semibold hover:text-flame">
                    {order.title_snapshot}
                  </Link>
                  <div className="text-xs text-chrome">
                    {order.public_code} · {brl(order.price_cents)} · {order.quantity ?? 1} un. · prevista {order.expected_date}
                  </div>
                </div>
                <StatusPill status={order.status} />
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {order.status === "pending_payment" ? (
                  <button type="button" disabled={!!busy} onClick={() => setStatus(order.id, "packing")} className="bg-asphalt px-3 py-1.5 text-[11px] uppercase tracking-widest text-lemon">
                    A separar
                  </button>
                ) : null}
                {order.status === "packing" || order.status === "held" ? (
                  <form
                    className="flex flex-wrap gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const form = new FormData(event.currentTarget);
                      void setStatus(order.id, "shipped", {
                        carrier: String(form.get("carrier") ?? ""),
                        trackingCode: String(form.get("trackingCode") ?? ""),
                      });
                    }}
                  >
                    <input name="carrier" placeholder="Correios" className="border border-black/10 px-2 py-1 text-xs" />
                    <input name="trackingCode" placeholder="Rastreio" className="border border-black/10 px-2 py-1 text-xs" />
                    <button className="bg-asphalt px-3 py-1.5 text-[11px] uppercase tracking-widest text-lemon">Postar</button>
                  </form>
                ) : null}
                {order.status === "shipped" ? (
                  <button type="button" disabled={!!busy} onClick={() => setStatus(order.id, "in_transit")} className="border border-black/15 px-3 py-1.5 text-[11px] uppercase tracking-widest">
                    Em trânsito
                  </button>
                ) : null}
                {order.status === "in_transit" || order.status === "shipped" ? (
                  <button type="button" disabled={!!busy} onClick={() => setStatus(order.id, "completed")} className="border border-black/15 px-3 py-1.5 text-[11px] uppercase tracking-widest">
                    Entregue
                  </button>
                ) : null}
                {["packing", "held", "shipped", "in_transit"].includes(order.status) ? (
                  <button type="button" disabled={!!busy} onClick={() => setStatus(order.id, "problem")} className="text-[11px] uppercase tracking-widest text-flame">
                    Problema
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}
