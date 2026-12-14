import { EscrowSteps } from "@/components/EscrowSteps";
import { LandingHero } from "@/components/LandingHero";
import { ListingCard } from "@/components/ListingCard";
import { STORE_NAME } from "@/lib/brand";
import { CONDITIONS, RARITIES } from "@/lib/catalog";
import { listListings } from "@/lib/store";

export default async function Home({
  searchParams,
}: {
  searchParams: { q?: string; rarity?: string; condition?: string };
}) {
  const listings = await listListings({
    q: searchParams.q,
    rarity: searchParams.rarity,
    condition: searchParams.condition,
  });

  return (
    <div className="space-y-10">
      <LandingHero />

      <section id="como" className="scroll-mt-24 space-y-4">
        <h2 className="font-display text-4xl">Como funciona</h2>
        <p className="max-w-2xl text-ink/70">
          Cada compra na {STORE_NAME} fica em custódia. A taxa da loja é 7% na liberação. O
          catálogo abaixo inclui peças de amostra e anúncios reais.
        </p>
        <EscrowSteps />
      </section>

      <section id="catalogo" className="scroll-mt-24 space-y-4">
        <h2 className="font-display text-4xl">Catálogo 1:64</h2>
        <form className="cardboard flex flex-col gap-3 rounded-md p-4 sm:flex-row sm:items-end" method="get">
          <label className="flex-1 text-xs uppercase tracking-widest text-chrome">
            Busca
            <input
              name="q"
              defaultValue={searchParams.q ?? ""}
              placeholder="Hot Wheels, Matchbox, Skyline, Treasure Hunt…"
              className="mt-1 w-full border border-black/10 bg-cream px-3 py-2 text-sm text-ink outline-none focus:border-flame"
            />
          </label>
          <label className="text-xs uppercase tracking-widest text-chrome sm:w-48">
            Raridade
            <select
              name="rarity"
              defaultValue={searchParams.rarity ?? ""}
              className="mt-1 w-full border border-black/10 bg-cream px-3 py-2 text-sm text-ink"
            >
              <option value="">Todas</option>
              {RARITIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs uppercase tracking-widest text-chrome sm:w-44">
            Estado
            <select
              name="condition"
              defaultValue={searchParams.condition ?? ""}
              className="mt-1 w-full border border-black/10 bg-cream px-3 py-2 text-sm text-ink"
            >
              <option value="">Todos</option>
              {CONDITIONS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <button className="bg-flame px-5 py-2 text-sm font-semibold uppercase tracking-widest text-cream">
            Filtrar
          </button>
        </form>

        {listings.length === 0 ? (
          <p className="text-chrome">Nenhuma miniatura nesta busca.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
