import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { confirmReceipt, getOrder } from "@/lib/store";
import { requirePerson } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { orderId: string } }) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  const viewer = await requirePerson(request);
  if (viewer instanceof Response) return viewer;
  const order = await getOrder(params.orderId);
  if (!order) return jsonError("Pedido não encontrado.", 404);
  try {
    const updated = await confirmReceipt(order, viewer.sub);
    return jsonOk({ order: updated });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Falha ao confirmar.", 400);
  }
}
