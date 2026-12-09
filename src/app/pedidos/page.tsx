import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { OrderList } from "@/components/OrderList";
import { listOrdersFor } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";

export default async function PedidosPage() {
  const viewer = await optionalViewer(headers());
  if (!viewer) redirect("/");
  const orders = await listOrdersFor(viewer.sub, "buyer");
  return (
    <div className="space-y-6">
      <h1 className="font-display text-5xl">Meus pedidos</h1>
      <OrderList orders={orders} empty="Você ainda não comprou nenhuma miniatura." />
    </div>
  );
}
