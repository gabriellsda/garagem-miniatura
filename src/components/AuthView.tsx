"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useCart } from "@/components/CartClient";

export function AuthView({ startCreate, next }: { startCreate: boolean; next: string }) {
  const router = useRouter();
  const { clear } = useCart();
  const [mode, setMode] = useState<"entrar" | "criar">(startCreate ? "criar" : "entrar");
  const [email, setEmail] = useState(mode === "entrar" ? "cliente@garagem.local" : "");
  const [password, setPassword] = useState(mode === "entrar" ? "cliente123" : "");
  const [name, setName] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!accepted) {
      setError("Aceite os termos para continuar.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const path = mode === "criar" ? "/api/auth/criar" : "/api/auth/entrar";
      const response = await fetch(path, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, name, accepted }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Falha.");
      const pending = window.sessionStorage.getItem("gm_checkout");
      if (pending) {
        const data = JSON.parse(pending) as {
          items: { listingId: string; qty: number }[];
          name: string;
          contact: string;
          city: string;
          address: string;
          expected: string;
        };
        const created = await fetch("/api/checkout", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(data),
        });
        const checkout = (await created.json()) as { error?: string; code?: string };
        if (!created.ok || !checkout.code) throw new Error(checkout.error || "Pedido não gravado.");
        await fetch("/api/checkout/pay", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ code: checkout.code }),
        });
        window.sessionStorage.removeItem("gm_checkout");
        clear();
        router.push(`/pedido/${checkout.code}`);
        router.refresh();
        return;
      }
      router.push(next === "/carrinho" || next === "/pedidos" ? next : "/pedidos");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-5">
      <h1 className="font-display text-4xl">{mode === "criar" ? "Criar conta" : "Entrar"}</h1>
      <p className="text-sm text-chrome">Amostra: cliente@garagem.local · cliente123</p>
      <form className="cardboard space-y-3 rounded-md p-5" onSubmit={submit}>
        {mode === "criar" ? (
          <label className="block text-[11px] uppercase tracking-widest text-chrome">
            Nome
            <input value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full border border-black/10 px-3 py-2 text-sm text-ink" />
          </label>
        ) : null}
        <label className="block text-[11px] uppercase tracking-widest text-chrome">
          E-mail
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="mt-1 w-full border border-black/10 px-3 py-2 text-sm text-ink" />
        </label>
        <label className="block text-[11px] uppercase tracking-widest text-chrome">
          Senha
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required className="mt-1 w-full border border-black/10 px-3 py-2 text-sm text-ink" />
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
          <span>
            Aceito os{" "}
            <Link href="/termos" className="underline">
              termos
            </Link>
          </span>
        </label>
        {error ? <p className="text-sm text-flame">{error}</p> : null}
        <button disabled={busy || !accepted} className="w-full bg-flame px-4 py-3 text-sm uppercase tracking-widest text-cream disabled:opacity-50">
          {busy ? "…" : mode === "criar" ? "Criar conta" : "Entrar"}
        </button>
        <button
          type="button"
          className="w-full text-xs uppercase tracking-widest text-chrome"
          onClick={() => {
            setMode(mode === "criar" ? "entrar" : "criar");
            setError("");
          }}
        >
          {mode === "criar" ? "Já tenho conta" : "Criar conta"}
        </button>
      </form>
    </div>
  );
}
