import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { getOrder, resolveDispute } from "@/lib/store";
import { canModerate, requirePerson } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { orderId: string } }) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  const viewer = await requirePerson(request);
  if (viewer instanceof Response) return viewer;
  if (!canModerate(viewer)) return jsonError("Sem permissão para mediar.", 403);
  const order = await getOrder(params.orderId);
  if (!order) return jsonError("Pedido não encontrado.", 404);
  let body: { decision?: string; note?: string };
  try {
    body = (await request.json()) as { decision?: string; note?: string };
  } catch {
    return jsonError("JSON inválido.", 400);
  }
  const decision = body.decision === "refund" ? "refund" : body.decision === "release" ? "release" : null;
  if (!decision) return jsonError("Decisão inválida.", 400);
  const note = String(body.note ?? "").trim().slice(0, 400);
  try {
    const updated = await resolveDispute(order, viewer.sub, decision, note);
    return jsonOk({ order: updated });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Falha ao resolver.", 400);
  }
}
