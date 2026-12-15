import { headers } from "next/headers";
import Link from "next/link";
import { OrderList } from "@/components/OrderList";
import { activeAccount } from "@/lib/account-session";
import { listOrdersFor } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";

export default async function PedidosPage() {
  const viewer = await optionalViewer(headers());
  const account = await activeAccount();
  const buyerId = account?.id ?? viewer?.sub;
  if (!buyerId) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-5xl">Meus pedidos</h1>
        <p className="text-sm text-ink/70">
          Entre com a conta de amostra ou use o código GM-#### da compra sem conta.
        </p>
        <Link href="/entrar" className="text-xs uppercase tracking-widest text-flame">
          Entrar
        </Link>
      </div>
    );
  }
  const orders = await listOrdersFor(buyerId, "buyer");
  return (
    <div className="space-y-6">
      <h1 className="font-display text-5xl">Meus pedidos</h1>
      <OrderList orders={orders} empty="Você ainda não comprou nenhuma miniatura." />
    </div>
  );
}
