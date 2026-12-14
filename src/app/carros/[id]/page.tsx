import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { Diecast } from "@/components/Diecast";
import { EscrowSteps } from "@/components/EscrowSteps";
import { CONDITIONS, RARITIES, SILHOUETTES, labelOf } from "@/lib/catalog";
import { brl, platformFeeCents, sellerPayoutCents } from "@/lib/money";
import { paymentProviderReady } from "@/lib/payments";
import { getListing } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";
import { BuyButton } from "@/components/BuyButton";

export default async function CarPage({ params }: { params: { id: string } }) {
  const listing = await getListing(params.id);
  if (!listing) notFound();
  const viewer = await optionalViewer(headers());
  const isOwner = viewer?.sub === listing.seller_id;
  const fee = platformFeeCents(listing.price_cents);
  const total = listing.price_cents + listing.shipping_cents;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="cardboard overflow-hidden rounded-md">
        <div className="px-4 pt-8" style={{ background: listing.color + "26" }}>
          <Diecast
            color={listing.color}
            accent={listing.accent}
            silhouette={listing.silhouette}
            rarity={listing.rarity}
            className="h-52 w-full"
          />
        </div>
        <div className="space-y-4 p-6">
          <div className="flex flex-wrap gap-2">
            <span className="badge bg-asphalt text-lemon">{labelOf(RARITIES, listing.rarity)}</span>
            <span className="badge bg-paper text-ink">{labelOf(CONDITIONS, listing.condition)}</span>
            {listing.sample ? <span className="badge bg-lemon text-ink">dados de amostra</span> : null}
          </div>
          <h1 className="font-display text-5xl leading-none">{listing.title}</h1>
          <p className="text-sm uppercase tracking-[0.18em] text-chrome">
            {listing.series} · {listing.year} · {listing.scale} · {labelOf(SILHOUETTES, listing.silhouette)}
          </p>
          <p className="max-w-prose text-ink/80">{listing.description}</p>
          <div className="border-t border-black/10 pt-4 text-sm text-ink/70">
            Vendedor: <strong>{listing.seller_name ?? "Colecionador"}</strong>
            {listing.seller_city ? ` · ${listing.seller_city}` : ""}
          </div>
        </div>
      </section>

      <aside className="space-y-5">
        <div className="cardboard rounded-md p-6">
          <div className="text-xs uppercase tracking-[0.2em] text-chrome">preço da peça</div>
          <div className="font-display text-6xl leading-none text-flame">{brl(listing.price_cents)}</div>
          <dl className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between">
              <dt>Frete</dt>
              <dd>{listing.shipping_cents === 0 ? "incluso / a combinar" : brl(listing.shipping_cents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Você paga</dt>
              <dd className="font-semibold">{brl(total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Estoque</dt>
              <dd>{listing.stock} un.</dd>
            </div>
            <div className="flex justify-between text-chrome">
              <dt>Taxa da loja (7%)</dt>
              <dd>{brl(fee)}</dd>
            </div>
            <div className="flex justify-between text-chrome">
              <dt>Vendedor recebe após confirmação</dt>
              <dd>{brl(sellerPayoutCents(listing.price_cents, listing.shipping_cents))}</dd>
            </div>
          </dl>

          {listing.status !== "active" || listing.stock < 1 ? (
            <p className="mt-6 text-sm text-flame">Esta peça já saiu da garagem.</p>
          ) : isOwner ? (
            <p className="mt-6 text-sm">Este é o seu anúncio. Acompanhe em <Link className="underline" href="/vendas">Vendas</Link>.</p>
          ) : viewer ? (
            <BuyButton listingId={listing.id} />
          ) : (
            <Link
              href="/#catalogo"
              className="mt-6 inline-flex w-full items-center justify-center bg-flame px-4 py-3 text-center text-sm font-semibold uppercase tracking-[0.16em] text-cream"
            >
              Ver o catálogo
            </Link>
          )}

          <p className="mt-4 text-xs text-chrome">
            {paymentProviderReady()
              ? "Checkout via Mercado Pago. O valor permanece em custódia até a confirmação."
              : viewer
                ? "Pagamento simulado neste ambiente — dados de amostra."
                : "Pagamento protegido em custódia. O catálogo abaixo é de amostra até o checkout real."}
          </p>
        </div>
        <EscrowSteps />
      </aside>
    </div>
  );
}
