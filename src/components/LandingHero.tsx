import Link from "next/link";
import { Diecast } from "@/components/Diecast";
import { STORE_NAME } from "@/lib/brand";

const HERO_CARS = [
  { color: "#d01212", accent: "#f5c400", silhouette: "muscle", rarity: "rlc" },
  { color: "#1d3557", accent: "#e9c46a", silhouette: "coupe", rarity: "premium" },
  { color: "#f4a261", accent: "#264653", silhouette: "bus", rarity: "th" },
] as const;

export function LandingHero() {
  return (
    <section className="overflow-hidden rounded-md bg-asphalt px-6 py-10 text-cream sm:px-10 sm:py-14">
      <div className="h-1 w-24 bg-lemon" />
      <p className="mt-5 text-xs uppercase tracking-[0.28em] text-lemon">{STORE_NAME}</p>
      <h1 className="mt-2 max-w-3xl font-display text-5xl leading-[0.9] sm:text-7xl">
        Hot Wheels e Matchbox 1:64
      </h1>
      <p className="mt-4 max-w-xl text-lg text-cream/80">
        Miniaturas de verdade — mainline, Treasure Hunt, premium e RLC. Você paga, a loja segura o
        valor, o vendedor envia, você confirma.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="#catalogo"
          className="bg-flame px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-cream"
        >
          Ver o catálogo
        </Link>
        <Link
          href="#como"
          className="border border-cream/30 px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-cream hover:border-lemon hover:text-lemon"
        >
          Pagamento protegido
        </Link>
      </div>
      <ul className="mt-6 flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.16em] text-lemon">
        <li className="rounded-sm border border-lemon/40 px-2 py-1">Hot Wheels</li>
        <li className="rounded-sm border border-lemon/40 px-2 py-1">Matchbox</li>
        <li className="rounded-sm border border-lemon/40 px-2 py-1">Premium · RLC</li>
        <li className="rounded-sm border border-lemon/40 px-2 py-1">Escala 1:64</li>
      </ul>
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {HERO_CARS.map((car) => (
          <div key={car.color} className="rounded-sm bg-cream/5 px-2 pt-3" aria-hidden="true">
            <Diecast
              color={car.color}
              accent={car.accent}
              silhouette={car.silhouette}
              rarity={car.rarity}
              className="h-24 w-full"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
