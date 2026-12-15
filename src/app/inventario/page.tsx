import { headers } from "next/headers";
import Link from "next/link";
import { RestockForm } from "@/components/RestockForm";
import { ShopEnter } from "@/components/ShopEnter";
import { REASON_LABEL } from "@/lib/market";
import { SAMPLE_SELLERS } from "@/lib/seed-data";
import { brl } from "@/lib/money";
import { activeShop } from "@/lib/shop-session";
import { inventorySummary, listInventory, listListings } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";

export default async function InventarioPage() {
  const viewer = await optionalViewer(headers());
  const shop = activeShop(viewer);
  if (!shop) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-5xl">Inventário</h1>
        <p className="text-sm text-ink/70">Entre como Schubert ou Addario para ver custo, localização e motivos.</p>
        <div className="flex flex-wrap gap-3">
          {SAMPLE_SELLERS.map((seller) => (
            <ShopEnter key={seller.id} sellerId={seller.id} name={seller.name} />
          ))}
        </div>
      </div>
    );
  }
  const [summary, movements, listings] = await Promise.all([
    inventorySummary(shop.id),
    listInventory(shop.id),
    listListings({ sellerId: shop.id }),
  ]);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs uppercase tracking-[0.24em] text-flame">kardex 1:64 · {shop.name}</p>
        <h1 className="font-display text-5xl">Inventário</h1>
        <p className="mt-2 max-w-xl text-ink/70">
          Unidades, custo, valor de venda e peças com uma ou menos. Cada movimento guarda o motivo.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="em estoque" value={String(summary.onHand)} />
        <Stat label="custo" value={brl(summary.costCents ?? 0)} />
        <Stat label="venda" value={brl(summary.saleCents ?? 0)} />
        <Stat label="1 un. ou menos" value={String(summary.low ?? 0)} />
        <Stat label="entradas" value={String(summary.entradas)} tone="in" />
        <Stat label="saídas" value={String(summary.saidas)} tone="out" />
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
          <ul className="cardboard divide-y divide-black/10 rounded-md">
            {listings.map((listing) => (
              <li key={listing.id} className="grid gap-3 px-4 py-4 lg:grid-cols-[1fr_auto]">
                <div>
                  <Link href={`/carros/${listing.id.split("__")[0]}`} className="font-semibold hover:text-flame">
                    {listing.title}
                  </Link>
                  <div className="text-xs text-chrome">
                    {listing.stock} un. · custo {brl(listing.cost_cents ?? 0)} · {listing.location || "sem local"}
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
              <li key={move.id} className="grid gap-2 px-4 py-3 text-sm sm:grid-cols-[8rem_1fr_auto]">
                <div className={move.kind === "entrada" ? "font-semibold text-[#2a9d8f]" : "font-semibold text-flame"}>
                  {move.kind} · {move.kind === "entrada" ? "+" : "−"}
                  {move.quantity}
                </div>
                <div>
                  <div>{move.listing_title ?? move.listing_id}</div>
                  <div className="text-xs text-chrome">
                    {move.reason ? REASON_LABEL[move.reason as keyof typeof REASON_LABEL] ?? move.reason : move.note}
                    {move.note ? ` · ${move.note}` : ""}
                  </div>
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

function Stat({ label, value, tone }: { label: string; value: string; tone?: "in" | "out" }) {
  const color = tone === "in" ? "text-[#2a9d8f]" : tone === "out" ? "text-flame" : "text-ink";
  return (
    <div className="cardboard rounded-md p-5">
      <div className="text-xs uppercase tracking-widest text-chrome">{label}</div>
      <div className={`font-display text-4xl leading-none ${color}`}>{value}</div>
    </div>
  );
}
