import Link from "next/link";
import { notFound } from "next/navigation";
import { Diecast } from "@/components/Diecast";
import { CONDITIONS, RARITIES, SILHOUETTES, labelOf } from "@/lib/catalog";
import { brl } from "@/lib/money";
import { getProduct } from "@/lib/store";
import { BuyButton } from "@/components/BuyButton";

export default async function CarPage({ params }: { params: { id: string } }) {
  const product = await getProduct(params.id);
  if (!product || product.offers.length === 0) notFound();

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="cardboard overflow-hidden rounded-md">
        <div className="px-4 pt-8" style={{ background: product.color + "26" }}>
          <Diecast
            color={product.color}
            accent={product.accent}
            silhouette={product.silhouette}
            rarity={product.rarity}
            className="h-52 w-full"
          />
        </div>
        <div className="space-y-4 p-6">
          <div className="flex flex-wrap gap-2">
            <span className="badge bg-asphalt text-lemon">{labelOf(RARITIES, product.rarity)}</span>
            {product.sample ? <span className="badge bg-lemon text-ink">dados de amostra</span> : null}
          </div>
          <h1 className="font-display text-5xl leading-none">{product.title}</h1>
          <p className="text-sm uppercase tracking-[0.18em] text-chrome">
            {product.series} · {product.year} · {product.scale} · {labelOf(SILHOUETTES, product.silhouette)}
          </p>
          <p className="max-w-prose text-ink/80">{product.description}</p>
        </div>
      </section>

      <aside className="space-y-4">
        <div className="cardboard rounded-md p-6">
          <div className="text-xs uppercase tracking-[0.2em] text-chrome">vendedores</div>
          <p className="mt-1 text-sm text-ink/70">
            A partir de {brl(product.price_cents)} · {product.offers.length} ofertas
          </p>
          <ul className="mt-4 divide-y divide-black/10">
            {product.offers.map((offer) => (
              <li key={offer.listingId} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <div className="font-semibold">{offer.seller_name}</div>
                  <div className="text-xs text-chrome">
                    {labelOf(CONDITIONS, offer.condition)}
                    {offer.seller_city ? ` · ${offer.seller_city}` : ""}
                  </div>
                  <div className="font-display text-3xl leading-none text-flame">{brl(offer.price_cents)}</div>
                </div>
                {offer.stock < 1 ? (
                  <span className="text-xs text-chrome">esgotado</span>
                ) : (
                  <BuyButton listingId={offer.listingId} compact />
                )}
              </li>
            ))}
          </ul>
        </div>
        <Link href="/#catalogo" className="block text-center text-xs uppercase tracking-widest text-chrome hover:text-flame">
          Voltar ao catálogo
        </Link>
      </aside>
    </div>
  );
}
