import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { OrderList } from "@/components/OrderList";
import { listListings, listOrdersFor } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";

export default async function VendasPage() {
  const viewer = await optionalViewer(headers());
  if (!viewer) redirect("/");
  const orders = await listOrdersFor(viewer.sub, "seller");
  const listings = await listListings({ sellerId: viewer.sub });
  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4">
        <h1 className="font-display text-5xl">Vendas</h1>
        <Link href="/vender" className="text-sm uppercase tracking-widest text-flame">
          Novo anúncio
        </Link>
      </div>
      <OrderList orders={orders} empty="Nenhuma venda ainda. Publique uma miniatura para entrar na garagem." />
      {listings.length > 0 ? (
        <p className="text-sm text-chrome">
          {listings.length} anúncio(s) ativo(s).{" "}
          <Link href="/meus-anuncios" className="underline">
            Ver todos
          </Link>
        </p>
      ) : null}
    </div>
  );
}
