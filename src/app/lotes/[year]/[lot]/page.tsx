import Link from "next/link";
import { notFound } from "next/navigation";
import { LotCarRow } from "@/components/LotCarRow";
import { parseLotParam, yearLotLabel } from "@/lib/catalog";
import { listProducts } from "@/lib/store";

export default async function LotPage({ params }: { params: { year: string; lot: string } }) {
  const parsed = parseLotParam(params.year, params.lot);
  if (!parsed) notFound();
  const products = (await listProducts({ year: parsed.year, lot: parsed.lot })).sort((a, b) =>
    a.title.localeCompare(b.title, "pt-BR"),
  );
  if (products.length === 0) notFound();

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] uppercase tracking-widest text-chrome">
          <Link href="/lotes" className="hover:text-flame">
            Lotes
          </Link>
          {" · "}
          {parsed.year}
        </p>
        <h1 className="font-display text-5xl leading-none">{yearLotLabel(parsed.year, parsed.lot)}</h1>
        <p className="mt-1 text-sm text-ink/70">
          {products.length} miniaturas neste lote. Preço baixo a alto e cópias nas lojas.
        </p>
      </div>
      <ul className="space-y-2">
        {products.map((product) => (
          <li key={product.id}>
            <LotCarRow product={product} />
          </li>
        ))}
      </ul>
    </div>
  );
}
