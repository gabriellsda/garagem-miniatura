import Link from "next/link";
import { StatusPill } from "@/components/StatusPill";
import type { Order } from "@/lib/catalog";
import { brl } from "@/lib/money";

export function OrderList({ orders, empty }: { orders: Order[]; empty: string }) {
  if (orders.length === 0) {
    return <p className="cardboard rounded-md p-6 text-chrome">{empty}</p>;
  }
  return (
    <ul className="divide-y divide-black/10 cardboard rounded-md">
      {orders.map((order) => (
        <li key={order.id}>
          <Link href={`/pedido/${order.id}`} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 hover:bg-paper">
            <div>
              <div className="font-semibold">{order.title_snapshot}</div>
              <div className="text-xs text-chrome">
                {order.id} · {brl(order.price_cents + order.shipping_cents)}
              </div>
            </div>
            <StatusPill status={order.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
