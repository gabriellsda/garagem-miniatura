"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/CartClient";
import type { Listing } from "@/lib/catalog";
import { SAMPLE_BUYER } from "@/lib/market";
import { brl } from "@/lib/money";

export function CartView({
  listings,
  defaultBuyer,
  expected,
}: {
  listings: Listing[];
  defaultBuyer: typeof SAMPLE_BUYER;
  expected: string;
}) {
  const { items, setQty, remove, clear } = useCart();
  const router = useRouter();
  const [name, setName] = useState(defaultBuyer.name);
  const [choose, setChoose] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const rows = items
    .map((item) => ({ ...item, listing: listings.find((listing) => listing.id === item.listingId) }))
    .filter((item) => item.listing);
  const total = rows.reduce(
    (sum, item) => sum + (item.listing?.price_cents ?? 0) * item.qty + (item.listing?.shipping_cents ?? 0),
    0,
  );

  async function guestPay() {
    setBusy(true);
    setError("");
    try {
      const created = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          items: rows.map((row) => ({ listingId: row.listingId, qty: row.qty })),
          name,
          contact: defaultBuyer.contact,
          city: defaultBuyer.city,
          address: defaultBuyer.address,
          expected,
        }),
      });
      const payload = (await created.json()) as { error?: string; code?: string };
      if (!created.ok || !payload.code) throw new Error(payload.error || "Falha ao gravar o pedido.");
      const paid = await fetch("/api/checkout/pay", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: payload.code }),
      });
      const payPayload = (await paid.json()) as { error?: string };
      if (!paid.ok) throw new Error(payPayload.error || "Falha no pagamento de amostra.");
      clear();
      setCode(payload.code);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha.");
    } finally {
      setBusy(false);
    }
  }

  function createAccount() {
    window.sessionStorage.setItem(
      "gm_checkout",
      JSON.stringify({
        items: rows.map((row) => ({ listingId: row.listingId, qty: row.qty })),
        name,
        contact: defaultBuyer.contact,
        city: defaultBuyer.city,
        address: defaultBuyer.address,
        expected,
      }),
    );
    router.push("/entrar?criar=1&volta=/carrinho");
  }

  return (
    <div className="space-y-5">
      <h1 className="font-display text-4xl sm:text-5xl">Carrinho</h1>
      {rows.length === 0 && !code ? <p className="text-chrome">Carrinho vazio. O total fica neste aparelho.</p> : null}
      {rows.map((row) => (
        <article key={row.listingId} className="cardboard flex flex-wrap items-center justify-between gap-3 rounded-md p-4">
          <div>
            <div className="font-semibold">{row.listing?.title}</div>
            <div className="text-xs text-chrome">
              {row.listing?.seller_name} · {brl(row.listing?.price_cents ?? 0)} · {row.listing?.stock} un.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              value={row.qty}
              onChange={(event) => setQty(row.listingId, Number(event.target.value.replace(/\D/g, "")) || 0)}
              className="w-16 border border-black/10 px-2 py-1.5 text-center text-sm"
            />
            <button type="button" onClick={() => remove(row.listingId)} className="text-xs uppercase tracking-widest text-chrome">
              Tirar
            </button>
          </div>
        </article>
      ))}
      {rows.length > 0 ? (
        <form
          className="cardboard space-y-3 rounded-md p-4"
          onSubmit={(event) => {
            event.preventDefault();
            setChoose(true);
          }}
        >
          <p className="font-display text-3xl">Total {brl(total)}</p>
          <label className="block text-[11px] uppercase tracking-widest text-chrome">
            Comprador
            <input value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full border border-black/10 px-3 py-2 text-sm text-ink" />
          </label>
          <p className="text-sm">Entrega prevista · {expected.split("-").reverse().join("/")}</p>
          <p className="text-sm text-chrome">{defaultBuyer.address}</p>
          {error ? <p className="text-sm text-flame">{error}</p> : null}
          <button className="bg-flame px-4 py-2 text-sm font-semibold uppercase tracking-widest text-cream">
            Ir ao pagamento
          </button>
        </form>
      ) : null}
      {choose && !code ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-asphalt/70 p-4">
          <div className="cardboard w-full max-w-md space-y-3 rounded-md p-6">
            <h2 className="font-display text-3xl">Pagamento de amostra</h2>
            {error ? <p className="text-sm text-flame">{error}</p> : null}
            <button type="button" disabled={busy} onClick={() => void guestPay()} className="w-full bg-flame px-4 py-3 text-sm uppercase tracking-widest text-cream">
              {busy ? "…" : "Seguir sem conta"}
            </button>
            <button type="button" onClick={createAccount} className="w-full border border-black/15 px-4 py-3 text-sm uppercase tracking-widest">
              Criar conta e gravar o pedido
            </button>
            <button type="button" onClick={() => setChoose(false)} className="w-full text-xs uppercase tracking-widest text-chrome">
              Voltar
            </button>
          </div>
        </div>
      ) : null}
      {code ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-asphalt/70 p-4">
          <div className="cardboard w-full max-w-md space-y-3 rounded-md p-6 text-center">
            <p className="text-xs uppercase tracking-widest text-chrome">pedido gravado</p>
            <h2 className="font-display text-5xl">{code}</h2>
            <p className="text-sm">A separar · {name}</p>
            <Link href={`/pedido/${code}`} className="block bg-asphalt px-4 py-3 text-sm uppercase tracking-widest text-lemon">
              Ver o código
            </Link>
          </div>
        </div>
      ) : null}
      <Link href="/#catalogo" className="block text-xs uppercase tracking-widest text-chrome hover:text-flame">
        Continuar no catálogo
      </Link>
    </div>
  );
}
