import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { getOrder, openDispute } from "@/lib/store";
import { requirePerson } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { orderId: string } }) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  const viewer = await requirePerson(request);
  if (viewer instanceof Response) return viewer;
  const order = await getOrder(params.orderId);
  if (!order) return jsonError("Pedido não encontrado.", 404);
  let body: { reason?: string };
  try {
    body = (await request.json()) as { reason?: string };
  } catch {
    return jsonError("JSON inválido.", 400);
  }
  const reason = String(body.reason ?? "").trim();
  if (reason.length < 8 || reason.length > 400) return jsonError("Descreva a disputa (8 a 400 caracteres).", 400);
  try {
    const updated = await openDispute(order, viewer.sub, reason);
    return jsonOk({ order: updated });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Falha na disputa.", 400);
  }
}
