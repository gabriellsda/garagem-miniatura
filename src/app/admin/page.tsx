import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { OrderList } from "@/components/OrderList";
import { listDisputedOrders } from "@/lib/store";
import { canModerate, optionalViewer } from "@/lib/viewer";

export default async function AdminPage() {
  const viewer = await optionalViewer(headers());
  if (!viewer || !canModerate(viewer)) notFound();
  const orders = await listDisputedOrders();
  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-[0.24em] text-flame">mesa da pista</p>
        <h1 className="font-display text-5xl">Disputas</h1>
        <p className="mt-2 text-ink/70">
          Libere o pagamento ao vendedor ou devolva o valor ao comprador. Só administradores da equipe.
        </p>
      </header>
      <OrderList orders={orders} empty="Nenhuma disputa aberta." />
    </div>
  );
}
