import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Diecast } from "@/components/Diecast";
import { OrderActions } from "@/components/OrderActions";
import { StatusPill } from "@/components/StatusPill";
import { PublicPay } from "@/components/PublicPay";
import { brl } from "@/lib/money";
import { formatDay } from "@/lib/market";
import { getOrder, getOrdersByCode, listEvents } from "@/lib/store";
import { canModerate, optionalViewer } from "@/lib/viewer";
import { activeAccount } from "@/lib/account-session";

export default async function PedidoPage({ params }: { params: { id: string } }) {
  const viewer = await optionalViewer(headers());
  const account = await activeAccount();
  const byCode = params.id.startsWith("GM-") ? await getOrdersByCode(params.id) : [];
  if (byCode.length > 0) {
    const first = byCode[0];
    return (
      <div className="mx-auto max-w-xl space-y-5">
        <p className="text-xs uppercase tracking-widest text-chrome">compra sem conta</p>
        <h1 className="font-display text-5xl leading-none">{first.public_code}</h1>
        <p className="text-lg font-semibold">{first.buyer_name}</p>
        <p className="text-sm">
          Entrega prevista · {first.expected_date ? formatDay(first.expected_date) : "—"}
        </p>
        <p className="text-sm text-chrome">{first.address}</p>
        <StatusPill status={first.status} />
        <ul className="cardboard divide-y divide-black/5 rounded-md">
          {byCode.map((order) => (
            <li key={order.id} className="flex justify-between px-4 py-3 text-sm">
              <span>
                {order.title_snapshot}
                <span className="block text-xs text-chrome">{order.seller_name}</span>
              </span>
              <span>
                {order.quantity ?? 1} · {brl(order.price_cents)}
              </span>
            </li>
          ))}
        </ul>
        {first.status === "pending_payment" ? <PublicPay code={first.public_code ?? params.id} /> : null}
        <Link href="/" className="block text-xs uppercase tracking-widest text-chrome hover:text-flame">
          Catálogo
        </Link>
      </div>
    );
  }

  const order = await getOrder(params.id);
  if (!order) notFound();
  const isBuyer = order.buyer_id === viewer?.sub || order.buyer_id === account?.id;
  const isSeller = order.seller_id === viewer?.sub;
  const admin = viewer ? canModerate(viewer) : false;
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
            {order.public_code ? <p className="text-sm font-semibold">{order.public_code}</p> : null}
            <dl className="grid gap-1 text-sm sm:grid-cols-2">
              <div>Comprador: {order.buyer_name ?? "—"}</div>
              <div>Vendedor: {order.seller_name ?? "—"}</div>
              <div>Peça: {brl(order.price_cents)}</div>
              <div>Frete: {brl(order.shipping_cents)}</div>
              <div>Endereço: {order.address ?? "—"}</div>
              <div>Prazo: {order.expected_date ? formatDay(order.expected_date) : "—"}</div>
            </dl>
            {order.tracking_code ? (
              <p className="text-sm">
                Rastreio: {order.tracking_carrier} · {order.tracking_code}
              </p>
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
