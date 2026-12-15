import Link from "next/link";
import { notFound } from "next/navigation";
import { LotCarRow } from "@/components/LotCarRow";
import { Diecast } from "@/components/Diecast";
import { SellerOffers } from "@/components/SellerOffers";
import { RARITIES, SILHOUETTES, labelOf, lotPath, yearLotLabel } from "@/lib/catalog";
import { brlRange, copiesLabel } from "@/lib/money";
import { getProduct, listProducts, relatedProducts } from "@/lib/store";

export default async function CarPage({ params }: { params: { id: string } }) {
  const product = await getProduct(params.id);
  if (!product || product.offers.length === 0) notFound();
  const related = await relatedProducts(product);
  const sameLot =
    product.lot != null
      ? (await listProducts({ year: product.year, lot: product.lot })).filter((row) => row.id !== product.id)
      : [];

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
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
              {product.series} ·{" "}
              {product.lot ? (
                <Link href={lotPath(product.year, product.lot)} className="hover:text-flame">
                  {yearLotLabel(product.year, product.lot)}
                </Link>
              ) : (
                yearLotLabel(product.year, product.lot)
              )}{" "}
              · {product.scale} · {labelOf(SILHOUETTES, product.silhouette)}
            </p>
            <p className="max-w-prose text-ink/80">{product.description}</p>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="cardboard rounded-md p-6">
            <div className="text-xs uppercase tracking-[0.2em] text-chrome">lojas</div>
            <p className="mt-1 font-display text-3xl leading-none text-flame">
              {brlRange(product.price_cents, product.max_cents)}
            </p>
            <p className="mt-1 text-sm text-ink/70">
              {copiesLabel(product.copies)} · {product.offers.length} lojas · baixo a alto
            </p>
            <div className="mt-4">
              <SellerOffers offers={product.offers} />
            </div>
          </div>
          {product.lot ? (
            <Link
              href={lotPath(product.year, product.lot)}
              className="block text-center text-xs uppercase tracking-widest text-chrome hover:text-flame"
            >
              Voltar ao lote {product.lot}
            </Link>
          ) : (
            <Link href="/lotes" className="block text-center text-xs uppercase tracking-widest text-chrome hover:text-flame">
              Voltar aos lotes
            </Link>
          )}
        </aside>
      </div>

      {sameLot.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-3xl">Mesmo lote</h2>
          <ul className="space-y-2">
            {sameLot.map((item) => (
              <li key={item.id}>
                <LotCarRow product={item} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {related.versions.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-3xl">Outras versões deste carro</h2>
          <ul className="space-y-2">
            {related.versions.map((item) => (
              <li key={item.id}>
                <LotCarRow product={item} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
