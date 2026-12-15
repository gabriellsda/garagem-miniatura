import Link from "next/link";
import { notFound } from "next/navigation";
import { ListingCard } from "@/components/ListingCard";
import { ReviewForm } from "@/components/ReviewForm";
import { ShopEnter } from "@/components/ShopEnter";
import { shopById } from "@/lib/shop-session";
import { listListings, listProducts, listReviews, reviewSummary, sellerMeta } from "@/lib/store";

export default async function ShopPage({ params }: { params: { id: string } }) {
  const shop = shopById(params.id);
  const offers = await listListings({ sellerId: params.id });
  if (!shop && offers.length === 0) notFound();
  const meta = sellerMeta(params.id);
  const name = shop?.name ?? meta?.name ?? offers[0]?.seller_name ?? "Loja";
  const city = shop?.city ?? meta?.city ?? offers[0]?.seller_city ?? "";
  const products = await listProducts({ sellerId: params.id });
  const reviews = await listReviews(params.id);
  const summary = await reviewSummary(params.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-widest text-chrome">loja</p>
          <h1 className="font-display text-4xl leading-none sm:text-5xl">{name}</h1>
          <p className="mt-1 text-sm text-ink/70">
            {city}
            {meta?.since ? ` · desde ${meta.since}` : ""} · {offers.length} peças
            {summary.count ? ` · ${summary.average.toFixed(1)} ★` : ""}
          </p>
          {meta?.about ? <p className="mt-2 max-w-xl text-sm text-ink/70">{meta.about}</p> : null}
          {meta?.contact ? <p className="text-xs text-chrome">{meta.contact}</p> : null}
        </div>
        {shop ? <ShopEnter sellerId={shop.id} name={shop.name} /> : null}
      </div>
      {products.length === 0 ? (
        <p className="text-chrome">Nenhuma peça nesta loja.</p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {products.map((product) => (
            <ListingCard key={product.id} product={product} />
          ))}
        </div>
      )}
      <section className="space-y-3">
        <h2 className="font-display text-3xl">Avaliações</h2>
        <ReviewForm sellerId={params.id} />
        {reviews.length === 0 ? <p className="text-sm text-chrome">Nenhuma avaliação ainda. Entre na conta de amostra para publicar.</p> : null}
        <ul className="space-y-2">
          {reviews.map((review) => (
            <li key={review.id} className="cardboard rounded-md px-4 py-3 text-sm">
              <div className="font-semibold">
                {review.author} · {review.rating} ★
              </div>
              <p className="text-ink/80">{review.text}</p>
            </li>
          ))}
        </ul>
      </section>
      <Link href="/lojas" className="block text-xs uppercase tracking-widest text-chrome hover:text-flame">
        Todas as lojas
      </Link>
    </div>
  );
}
