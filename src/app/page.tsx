import { ListingCard } from "@/components/ListingCard";
import { CONDITIONS, RARITIES } from "@/lib/catalog";
import { parseReais } from "@/lib/money";
import { SAMPLE_SELLERS, SAMPLE_SERIES } from "@/lib/seed-data";
import { listProducts } from "@/lib/store";

export default async function Home({
  searchParams,
}: {
  searchParams: {
    q?: string;
    rarity?: string;
    condition?: string;
    series?: string;
    city?: string;
    min?: string;
    max?: string;
  };
}) {
  const minCents = searchParams.min ? parseReais(searchParams.min) : undefined;
  const maxCents = searchParams.max ? parseReais(searchParams.max) : undefined;
  const products = await listProducts({
    q: searchParams.q,
    rarity: searchParams.rarity,
    condition: searchParams.condition,
    series: searchParams.series,
    city: searchParams.city,
    minCents: minCents ?? undefined,
    maxCents: maxCents ?? undefined,
  });
  const cities = [...new Set(SAMPLE_SELLERS.map((seller) => seller.city))];

  return (
    <div className="space-y-5">
      <section id="catalogo" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-4xl leading-none sm:text-5xl">1:64</h1>
            <p className="mt-1 text-sm text-ink/70">Hot Wheels · Matchbox · uma peça, várias lojas</p>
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

        <form className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6 lg:items-end" method="get">
          <label className="text-[11px] uppercase tracking-widest text-chrome lg:col-span-2">
            Busca
            <input
              name="q"
              defaultValue={searchParams.q ?? ""}
              placeholder="Hot Wheels, Matchbox, Skyline…"
              className="mt-1 w-full border border-black/10 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-flame"
            />
          </label>
          <label className="text-[11px] uppercase tracking-widest text-chrome">
            Série
            <select
              name="series"
              defaultValue={searchParams.series ?? ""}
              className="mt-1 w-full border border-black/10 bg-white px-3 py-2 text-sm text-ink"
            >
              <option value="">Todas</option>
              {SAMPLE_SERIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="text-[11px] uppercase tracking-widest text-chrome">
            Localização
            <select
              name="city"
              defaultValue={searchParams.city ?? ""}
              className="mt-1 w-full border border-black/10 bg-white px-3 py-2 text-sm text-ink"
            >
              <option value="">Todas</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </label>
          <label className="text-[11px] uppercase tracking-widest text-chrome">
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
          <label className="text-[11px] uppercase tracking-widest text-chrome">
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
          <label className="text-[11px] uppercase tracking-widest text-chrome">
            Mín. R$
            <input
              name="min"
              defaultValue={searchParams.min ?? ""}
              inputMode="decimal"
              className="mt-1 w-full border border-black/10 bg-white px-3 py-2 text-sm text-ink"
            />
          </label>
          <label className="text-[11px] uppercase tracking-widest text-chrome">
            Máx. R$
            <input
              name="max"
              defaultValue={searchParams.max ?? ""}
              inputMode="decimal"
              className="mt-1 w-full border border-black/10 bg-white px-3 py-2 text-sm text-ink"
            />
          </label>
          <button className="bg-asphalt px-4 py-2 text-sm font-semibold uppercase tracking-widest text-lemon">
            Filtrar
          </button>
        </form>

        {products.length === 0 ? (
          <p className="text-chrome">Nenhuma miniatura nesta busca.</p>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {products.map((product) => (
              <ListingCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
      <p className="text-xs text-chrome">Pagamento em custódia · taxa 7% · compra sem conta com código GM-####</p>
    </div>
  );
}
