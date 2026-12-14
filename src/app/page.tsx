import { ListingCard } from "@/components/ListingCard";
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
    <div className="space-y-5">
      <section id="catalogo" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-4xl leading-none sm:text-5xl">1:64</h1>
            <p className="mt-1 text-sm text-ink/70">Hot Wheels · Matchbox</p>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
            <a
              href="/"
              className={`rounded-sm border px-2 py-1 ${
                !searchParams.q
                  ? "border-flame bg-flame text-cream"
                  : "border-black/10 bg-white hover:border-flame hover:text-flame"
              }`}
            >
              Todas
            </a>
            <a
              href="/?q=Hot+Wheels"
              className={`rounded-sm border px-2 py-1 ${
                searchParams.q === "Hot Wheels"
                  ? "border-flame bg-flame text-cream"
                  : "border-black/10 bg-white hover:border-flame hover:text-flame"
              }`}
            >
              Hot Wheels
            </a>
            <a
              href="/?q=Matchbox"
              className={`rounded-sm border px-2 py-1 ${
                searchParams.q === "Matchbox"
                  ? "border-flame bg-flame text-cream"
                  : "border-black/10 bg-white hover:border-flame hover:text-flame"
              }`}
            >
              Matchbox
            </a>
          </div>
        </div>

        <form className="flex flex-col gap-2 sm:flex-row sm:items-end" method="get">
          <label className="flex-1 text-[11px] uppercase tracking-widest text-chrome">
            Busca
            <input
              name="q"
              defaultValue={searchParams.q ?? ""}
              placeholder="Hot Wheels, Matchbox, Skyline…"
              className="mt-1 w-full border border-black/10 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-flame"
            />
          </label>
          <label className="text-[11px] uppercase tracking-widest text-chrome sm:w-40">
            Raridade
            <select
              name="rarity"
              defaultValue={searchParams.rarity ?? ""}
              className="mt-1 w-full border border-black/10 bg-white px-3 py-2 text-sm text-ink"
            >
              <option value="">Todas</option>
              {RARITIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-[11px] uppercase tracking-widest text-chrome sm:w-36">
            Estado
            <select
              name="condition"
              defaultValue={searchParams.condition ?? ""}
              className="mt-1 w-full border border-black/10 bg-white px-3 py-2 text-sm text-ink"
            >
              <option value="">Todos</option>
              {CONDITIONS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <button className="bg-asphalt px-4 py-2 text-sm font-semibold uppercase tracking-widest text-lemon">
            Filtrar
          </button>
        </form>

        {listings.length === 0 ? (
          <p className="text-chrome">Nenhuma miniatura nesta busca.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </section>
      <p className="text-xs text-chrome">Pagamento em custódia · taxa 7%</p>
    </div>
  );
}
