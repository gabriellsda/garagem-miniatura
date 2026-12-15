import Link from "next/link";
import { lotPath, SAMPLE_YEAR_LOTS } from "@/lib/catalog";
import { listProducts } from "@/lib/store";

export default async function LotsPage() {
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-5xl leading-none">Lotes</h1>
        <p className="mt-1 text-sm text-ink/70">Um ano, os lotes daquele ano. Abra o lote para ver cada miniatura.</p>
      </div>
      {years.map((group) => (
        <section key={group.year} className="space-y-3">
          <h2 className="font-display text-3xl">{group.year}</h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {group.lots.map((item) => (
              <li key={item.lot}>
                <Link
                  href={lotPath(group.year, item.lot)}
                  className="cardboard block rounded-md p-4 hover:text-flame"
                >
                  <div className="text-[11px] uppercase tracking-widest text-chrome">lote</div>
                  <div className="font-display text-5xl leading-none">{item.lot}</div>
                  <div className="mt-1 text-sm text-chrome">{item.count} peças</div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
