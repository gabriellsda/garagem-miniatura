import Link from "next/link";
import { headers } from "next/headers";
import { getOrder } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";

export default async function PaymentReturnPage({
  searchParams,
}: {
  searchParams: { order?: string };
}) {
  const viewer = await optionalViewer(headers());
  const order = searchParams.order ? await getOrder(searchParams.order) : null;
  const mine = order && viewer && order.buyer_id === viewer.sub;

  return (
    <div className="mx-auto max-w-lg cardboard rounded-md p-8">
      <h1 className="font-display text-4xl">Retorno do pagamento</h1>
      <p className="mt-3 text-ink/70">
        Se o Mercado Pago aprovou, a custódia aparece no pedido em instantes via webhook. Se ainda
        estiver pendente, recarregue a página do pedido.
      </p>
      {mine ? (
        <Link href={`/pedido/${order.id}`} className="mt-6 inline-block bg-flame px-4 py-2 text-sm uppercase tracking-widest text-cream">
          Ver pedido
        </Link>
      ) : (
        <Link href="/pedidos" className="mt-6 inline-block underline">
          Ir para meus pedidos
        </Link>
      )}
    </div>
  );
}
