import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { simulatedPaymentsAllowed } from "@/lib/payments";
import { getOrder, markHeld } from "@/lib/store";
import { requirePerson } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { orderId: string } }) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  const viewer = await requirePerson(request);
  if (viewer instanceof Response) return viewer;
  if (!simulatedPaymentsAllowed()) {
    return jsonError("Pagamento simulado só existe no ambiente local de amostra.", 403);
  }
  const order = await getOrder(params.orderId);
  if (!order) return jsonError("Pedido não encontrado.", 404);
  if (order.buyer_id !== viewer.sub) return jsonError("Só o comprador pode pagar.", 403);
  if (order.payment_provider !== "simulated") return jsonError("Este pedido não usa pagamento simulado.", 400);
  const updated = await markHeld(
    order.id,
    viewer.sub,
    "Pagamento simulado aprovado. Valor retido em custódia (dados de amostra).",
  );
  return jsonOk({ order: updated });
}
