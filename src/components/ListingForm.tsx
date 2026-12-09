"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CONDITIONS, RARITIES, SILHOUETTES } from "@/lib/catalog";
import { Diecast } from "@/components/Diecast";

export function ListingForm({ defaultCity }: { defaultCity: string }) {
  const router = useRouter();
  const [color, setColor] = useState("#d01212");
  const [accent, setAccent] = useState("#f5c400");
  const [silhouette, setSilhouette] = useState("coupe");
  const [rarity, setRarity] = useState("mainline");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/listings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: form.get("title"),
          series: form.get("series"),
          year: Number(form.get("year")),
          condition: form.get("condition"),
          rarity: form.get("rarity"),
          silhouette: form.get("silhouette"),
          color: form.get("color"),
          accent: form.get("accent"),
          description: form.get("description"),
          price: form.get("price"),
          shipping: form.get("shipping"),
          stock: Number(form.get("stock")),
          city: form.get("city"),
        }),
      });
      const payload = (await response.json()) as { error?: string; id?: string };
      if (!response.ok || !payload.id) {
        throw new Error(payload.error || "Não foi possível publicar.");
      }
      router.push(`/carros/${payload.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao publicar.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="cardboard space-y-4 rounded-md p-6">
        <Field label="Título" name="title" placeholder="Nissan Skyline GT-R R34 Premium" required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Série" name="series" placeholder="Car Culture, Mainline, RLC…" required />
          <Field label="Ano" name="year" type="number" defaultValue="2024" required />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Select label="Estado" name="condition" options={CONDITIONS} />
          <label className="text-xs uppercase tracking-widest text-chrome">
            Raridade
            <select
              name="rarity"
              value={rarity}
              onChange={(e) => setRarity(e.target.value)}
              className="mt-1 w-full border border-black/10 bg-cream px-3 py-2 text-sm text-ink"
            >
              {RARITIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs uppercase tracking-widest text-chrome">
            Silhueta
            <select
              name="silhouette"
              value={silhouette}
              onChange={(e) => setSilhouette(e.target.value)}
              className="mt-1 w-full border border-black/10 bg-cream px-3 py-2 text-sm text-ink"
            >
              {SILHOUETTES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs uppercase tracking-widest text-chrome">
            Cor da pintura
            <input
              name="color"
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="mt-1 h-10 w-full bg-cream"
            />
          </label>
          <label className="text-xs uppercase tracking-widest text-chrome">
            Faixa / detalhe
            <input
              name="accent"
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="mt-1 h-10 w-full bg-cream"
            />
          </label>
        </div>
        <label className="text-xs uppercase tracking-widest text-chrome">
          Descrição
          <textarea
            name="description"
            required
            rows={5}
            placeholder="Cartela, blister, resticker, envio, detalhes de caixa…"
            className="mt-1 w-full border border-black/10 bg-cream px-3 py-2 text-sm text-ink"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Preço (R$)" name="price" placeholder="149,90" required />
          <Field label="Frete (R$)" name="shipping" placeholder="18,00" defaultValue="0" />
          <Field label="Estoque (entrada)" name="stock" type="number" defaultValue="1" required />
          <Field label="Cidade" name="city" placeholder="Belém, PA" defaultValue={defaultCity} />
        </div>
        {error ? <p className="text-sm text-flame">{error}</p> : null}
        <button
          disabled={busy}
          className="bg-asphalt px-5 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-lemon disabled:opacity-60"
        >
          {busy ? "Publicando…" : "Publicar anúncio"}
        </button>
      </div>
      <aside className="cardboard h-fit rounded-md p-4">
        <div className="text-xs uppercase tracking-widest text-chrome">prévia 1:64</div>
        <Diecast color={color} accent={accent} silhouette={silhouette} rarity={rarity} className="mt-2 h-28 w-full" />
        <p className="mt-3 text-sm text-ink/70">
          Cada venda gera uma saída no estoque. A pista fica com 7% da transação na liberação.
        </p>
      </aside>
    </form>
  );
}

function Field(props: {
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  type?: string;
  defaultValue?: string;
}) {
  return (
    <label className="text-xs uppercase tracking-widest text-chrome">
      {props.label}
      <input
        name={props.name}
        type={props.type ?? "text"}
        required={props.required}
        placeholder={props.placeholder}
        defaultValue={props.defaultValue}
        className="mt-1 w-full border border-black/10 bg-cream px-3 py-2 text-sm text-ink outline-none focus:border-flame"
      />
    </label>
  );
}

function Select({
  label,
  name,
  options,
}: {
  label: string;
  name: string;
  options: readonly { id: string; label: string }[];
}) {
  return (
    <label className="text-xs uppercase tracking-widest text-chrome">
      {label}
      <select name={name} className="mt-1 w-full border border-black/10 bg-cream px-3 py-2 text-sm text-ink">
        {options.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}
