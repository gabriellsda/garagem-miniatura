import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Diecast } from "@/components/Diecast";
import { OrderActions } from "@/components/OrderActions";
import { StatusPill } from "@/components/StatusPill";
import { brl } from "@/lib/money";
import { getOrder, listEvents } from "@/lib/store";
import { canModerate, optionalViewer } from "@/lib/viewer";

export default async function PedidoPage({ params }: { params: { id: string } }) {
  const viewer = await optionalViewer(headers());
  const order = await getOrder(params.id);
  if (!order || !viewer) notFound();

  const isBuyer = order.buyer_id === viewer.sub;
  const isSeller = order.seller_id === viewer.sub;
  const admin = canModerate(viewer);
  if (!isBuyer && !isSeller && !admin) notFound();

  const events = await listEvents(order.id);
  const role = isBuyer ? "buyer" : isSeller ? "seller" : "admin";

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="space-y-5">
        <div className="cardboard overflow-hidden rounded-md">
          <div className="px-4 pt-6" style={{ background: (order.listing_color ?? "#d01212") + "22" }}>
            <Diecast
              color={order.listing_color ?? "#d01212"}
              accent={order.listing_accent ?? "#f5c400"}
              silhouette={order.listing_silhouette ?? "coupe"}
              rarity={order.listing_rarity ?? "mainline"}
              className="h-36 w-full"
            />
          </div>
          <div className="space-y-3 p-6">
            <StatusPill status={order.status} />
            <h1 className="font-display text-4xl leading-none">{order.title_snapshot}</h1>
            <dl className="grid gap-1 text-sm sm:grid-cols-2">
              <div>Comprador: {order.buyer_name ?? "—"}</div>
              <div>Vendedor: {order.seller_name ?? "—"}</div>
              <div>Peça: {brl(order.price_cents)}</div>
              <div>Frete: {brl(order.shipping_cents)}</div>
              <div>Taxa da pista (7%): {brl(order.fee_cents)}</div>
              <div>Intermediador: {order.payment_provider === "mercadopago" ? "Mercado Pago" : "simulado (amostra)"}</div>
            </dl>
            {order.tracking_code ? (
              <p className="text-sm">
                Rastreio: {order.tracking_carrier} · {order.tracking_code}
              </p>
            ) : null}
            {order.dispute_reason ? (
              <p className="text-sm text-flame">Disputa: {order.dispute_reason}</p>
            ) : null}
          </div>
        </div>
        <OrderActions orderId={order.id} role={role} status={order.status} />
      </section>
      <aside className="cardboard rounded-md p-6">
        <h2 className="font-display text-3xl">Linha do tempo</h2>
        <ol className="mt-4 space-y-4">
          {events.map((event) => (
            <li key={event.id} className="border-l-2 border-lemon pl-3">
              <div className="text-xs uppercase tracking-widest text-chrome">
                {new Date(event.created_at).toLocaleString("pt-BR")}
              </div>
              <div className="text-sm">{event.message}</div>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}
