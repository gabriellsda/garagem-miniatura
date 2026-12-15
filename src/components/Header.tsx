import Link from "next/link";
import { CartNav } from "@/components/CartClient";
import type { Viewer } from "@/lib/viewer";
import { canModerate } from "@/lib/viewer";

export function Header({ viewer }: { viewer: Viewer | null }) {
  return (
    <header className="sticky top-0 z-20 border-b border-black/10 bg-asphalt text-cream">
      <div className="h-1 w-full bg-lemon" />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex flex-col leading-none">
          <span className="font-display text-3xl tracking-wide text-lemon sm:text-4xl">GARAGEM</span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-cream/80">
            Miniatura
          </span>
        </Link>
        {viewer ? (
          <nav className="hidden items-center gap-5 text-sm text-cream/80 sm:flex">
            <Link href="/#catalogo" className="hover:text-lemon">
              Catálogo
            </Link>
            <Link href="/lojas" className="hover:text-lemon">
              Lojas
            </Link>
            <CartNav />
            <Link href="/envios" className="hover:text-lemon">
              Envios
            </Link>
            <Link href="/minha-loja" className="hover:text-lemon">
              Minha loja
            </Link>
            <Link href="/vender" className="hover:text-lemon">
              Vender
            </Link>
            <Link href="/pedidos" className="hover:text-lemon">
              Pedidos
            </Link>
            <Link href="/vendas" className="hover:text-lemon">
              Vendas
            </Link>
            <Link href="/carteira" className="hover:text-lemon">
              Carteira
            </Link>
            <Link href="/inventario" className="hover:text-lemon">
              Inventário
            </Link>
            {canModerate(viewer) ? (
              <Link href="/admin" className="hover:text-lemon">
                Disputas
              </Link>
            ) : null}
          </nav>
        ) : (
          <nav className="hidden items-center gap-5 text-sm text-cream/80 sm:flex">
            <Link href="/#catalogo" className="hover:text-lemon">
              Catálogo
            </Link>
            <Link href="/lojas" className="hover:text-lemon">
              Lojas
            </Link>
            <CartNav />
            <Link href="/entrar" className="hover:text-lemon">
              Entrar
            </Link>
            <Link href="/minha-loja" className="hover:text-lemon">
              Minha loja
            </Link>
          </nav>
        )}
        <nav className="flex flex-wrap justify-end gap-x-3 gap-y-1 text-[11px] uppercase tracking-widest text-cream/80 sm:hidden">
          <Link href="/#catalogo">Catálogo</Link>
          <Link href="/lojas">Lojas</Link>
          <CartNav />
          <Link href="/entrar">Entrar</Link>
          <Link href="/minha-loja">Minha loja</Link>
          {viewer ? (
            <>
              <Link href="/vender">Vender</Link>
              <Link href="/pedidos">Pedidos</Link>
              <Link href="/vendas">Vendas</Link>
              <Link href="/carteira">Carteira</Link>
              <Link href="/inventario">Inventário</Link>
            </>
          ) : null}
        </nav>
        <div className="text-right text-xs text-cream/70">
          {viewer ? (
            <>
              <div className="text-cream">{viewer.name}</div>
              {viewer.simulated ? <div>visualizador simulado</div> : null}
            </>
          ) : (
            <span className="uppercase tracking-widest text-lemon">Hot Wheels · Matchbox</span>
          )}
        </div>
      </div>
    </header>
  );
}
