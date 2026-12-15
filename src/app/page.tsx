import Link from "next/link";
import { LotCarRow } from "@/components/LotCarRow";
import { lotPath, SAMPLE_YEAR_LOTS } from "@/lib/catalog";
import { listProducts } from "@/lib/store";

export default async function Home({ searchParams }: { searchParams: { q?: string } }) {
  const query = searchParams.q?.trim() ?? "";
  const years = await Promise.all(
    SAMPLE_YEAR_LOTS.map(async (group) => ({
      ...group,
      lots: await Promise.all(
        group.lots.map(async (lot) => ({
          lot,
          count: (await listProducts({ year: group.year, lot })).length,
        })),
      ),
    })),
  );
  const shelf = query
    ? await listProducts({ q: query })
    : (await listProducts({ year: 2026 })).sort(
        (a, b) => (a.lot ?? "").localeCompare(b.lot ?? "") || a.title.localeCompare(b.title, "pt-BR"),
      );

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-5xl leading-none">1:64</h1>
            <p className="mt-1 text-sm text-ink/70">Ano → lote → miniatura → lojas</p>
          </div>
          <form method="get" className="flex gap-2">
            <input
              name="q"
              defaultValue={query}
              placeholder="Buscar miniatura…"
              className="w-56 border border-black/10 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-flame"
            />
            <button className="bg-asphalt px-3 py-2 text-xs font-semibold uppercase tracking-widest text-lemon">
              Buscar
            </button>
          </form>
        </div>

        {years.map((group) => (
          <div key={group.year} className="space-y-2">
            <h2 className="font-display text-3xl">{group.year}</h2>
            <ul className="grid gap-3 sm:grid-cols-3">
              {group.lots.map((item) => (
                <li key={item.lot}>
                  <Link href={lotPath(group.year, item.lot)} className="cardboard block rounded-md p-4 hover:text-flame">
                    <div className="text-[11px] uppercase tracking-widest text-chrome">lote</div>
                    <div className="font-display text-5xl leading-none">{item.lot}</div>
                    <div className="mt-1 text-sm text-chrome">{item.count} peças</div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-3xl">{query ? "Busca" : "2026 na prateleira"}</h2>
          {!query ? (
            <Link href="/lotes" className="text-xs uppercase tracking-widest text-chrome hover:text-flame">
              Todos os lotes
            </Link>
          ) : null}
        </div>
        {shelf.length === 0 ? (
          <p className="text-chrome">Nenhuma miniatura nesta busca.</p>
        ) : (
          <ul className="space-y-2">
            {shelf.map((product) => (
              <li key={product.id}>
                <LotCarRow product={product} />
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="text-xs text-chrome">Pagamento em custódia · taxa 7% · compra sem conta com código GM-XXXX</p>
    </div>
  );
}
