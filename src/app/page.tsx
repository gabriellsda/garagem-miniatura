import { EscrowSteps } from "@/components/EscrowSteps";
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
      <section className="overflow-hidden rounded-md bg-asphalt px-6 py-8 text-cream sm:px-10">
        <div className="h-1 w-24 bg-lemon" />
        <p className="mt-5 text-xs uppercase tracking-[0.28em] text-lemon">{STORE_NAME}</p>
        <h1 className="mt-2 max-w-3xl font-display text-5xl leading-[0.9] sm:text-7xl">
          Miniaturas de carro com pagamento protegido.
        </h1>
        <p className="mt-4 max-w-xl text-cream/75">
          Você paga, a {STORE_NAME} segura o valor, o vendedor envia, você confirma. Cada transação
          deixa 7% para a loja. Estoque entra e sai no kardex. Catálogo abaixo mistura amostra e anúncios reais.
        </p>
      </section>

      <EscrowSteps />

      <form className="cardboard flex flex-col gap-3 rounded-md p-4 sm:flex-row sm:items-end" method="get">
        <label className="flex-1 text-xs uppercase tracking-widest text-chrome">
          Busca
          <input
            name="q"
            defaultValue={searchParams.q ?? ""}
            placeholder="Skyline, Treasure Hunt, RLC…"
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
    </div>
  );
}
