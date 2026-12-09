import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RestockForm } from "@/components/RestockForm";
import { inventorySummary, listInventory, listListings } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";

export default async function InventarioPage() {
  const viewer = await optionalViewer(headers());
  if (!viewer) redirect("/");
  const [summary, movements, listings] = await Promise.all([
    inventorySummary(viewer.sub),
    listInventory(viewer.sub),
    listListings({ sellerId: viewer.sub }),
  ]);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs uppercase tracking-[0.24em] text-flame">kardex 1:64</p>
        <h1 className="font-display text-5xl">Inventário</h1>
        <p className="mt-2 max-w-xl text-ink/70">
          Entrada quando a peça chega na garagem. Saída quando vende. Cada venda paga 7% para a
          pista na liberação do pagamento.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="em estoque" value={summary.onHand} />
        <Stat label="entradas" value={summary.entradas} tone="in" />
        <Stat label="saídas" value={summary.saidas} tone="out" />
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-3xl">Estoque por anúncio</h2>
        {listings.length === 0 ? (
          <p className="cardboard rounded-md p-6 text-chrome">
            Nenhum anúncio ainda.{" "}
            <Link href="/vender" className="underline">
              Publicar peça
            </Link>
          </p>
        ) : (
          <ul className="divide-y divide-black/10 cardboard rounded-md">
            {listings.map((listing) => (
              <li key={listing.id} className="grid gap-3 px-4 py-4 sm:grid-cols-[1fr_auto]">
                <div>
                  <Link href={`/carros/${listing.id}`} className="font-semibold hover:text-flame">
                    {listing.title}
                  </Link>
                  <div className="text-xs text-chrome">
                    {listing.stock} em estoque
                    {listing.status !== "active" ? ` · ${listing.status}` : ""}
                  </div>
                </div>
                <RestockForm listingId={listing.id} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="cardboard rounded-md">
        <h2 className="border-b border-black/10 px-4 py-3 font-semibold">Movimentações</h2>
        {movements.length === 0 ? (
          <p className="px-4 py-6 text-sm text-chrome">Nenhuma entrada ou saída ainda.</p>
        ) : (
          <ul className="divide-y divide-black/10">
            {movements.map((move) => (
              <li key={move.id} className="grid gap-2 px-4 py-3 text-sm sm:grid-cols-[7rem_1fr_auto]">
                <div className={move.kind === "entrada" ? "font-semibold text-[#2a9d8f]" : "font-semibold text-flame"}>
                  {move.kind === "entrada" ? "Entrada" : "Saída"} · {move.kind === "entrada" ? "+" : "−"}
                  {move.quantity}
                </div>
                <div>
                  <div>{move.listing_title ?? move.listing_id}</div>
                  <div className="text-xs text-chrome">{move.note}</div>
                </div>
                <div className="text-right text-xs text-chrome">
                  saldo {move.balance_after}
                  <div>{new Date(move.created_at).toLocaleString("pt-BR")}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: "in" | "out" }) {
  const color = tone === "in" ? "text-[#2a9d8f]" : tone === "out" ? "text-flame" : "text-ink";
  return (
    <div className="cardboard rounded-md p-5">
      <div className="text-xs uppercase tracking-widest text-chrome">{label}</div>
      <div className={`font-display text-5xl leading-none ${color}`}>{value}</div>
    </div>
  );
}
