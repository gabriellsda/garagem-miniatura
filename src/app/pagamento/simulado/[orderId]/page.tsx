import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { SimulatedPay } from "@/components/SimulatedPay";
import { brl } from "@/lib/money";
import { simulatedPaymentsAllowed } from "@/lib/payments";
import { getOrder } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";

export default async function SimulatedPayPage({ params }: { params: { orderId: string } }) {
  const viewer = await optionalViewer(headers());
  const order = await getOrder(params.orderId);
  if (!simulatedPaymentsAllowed()) notFound();
  if (!order || !viewer || order.buyer_id !== viewer.sub) notFound();

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="rounded-md bg-lemon px-4 py-2 text-sm font-semibold text-ink">
        Pagamento simulado — dados de amostra. Sem cobrança real neste ambiente.
      </div>
      <section className="cardboard rounded-md p-6">
        <p className="text-xs uppercase tracking-[0.2em] text-chrome">intermediador garagem miniatura</p>
        <h1 className="mt-2 font-display text-4xl">Custódia do pedido</h1>
        <p className="mt-2 text-ink/70">{order.title_snapshot}</p>
        <div className="mt-4 font-display text-5xl text-flame">
          {brl(order.price_cents + order.shipping_cents)}
        </div>
        <p className="mt-3 text-sm text-ink/70">
          Ao confirmar, o valor entra em custódia. O vendedor só recebe quando você confirmar a
          entrega. No ar, isso passa a ser um checkout Mercado Pago.
        </p>
        {order.status === "pending_payment" ? (
          <SimulatedPay orderId={order.id} />
        ) : (
          <p className="mt-6 text-sm">Este pedido já saiu da etapa de pagamento.</p>
        )}
      </section>
    </div>
  );
}
