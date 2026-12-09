import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { getOrder, markShipped } from "@/lib/store";
import { requirePerson } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { orderId: string } }) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  const viewer = await requirePerson(request);
  if (viewer instanceof Response) return viewer;
  const order = await getOrder(params.orderId);
  if (!order) return jsonError("Pedido não encontrado.", 404);
  let body: { trackingCode?: string; carrier?: string };
  try {
    body = (await request.json()) as { trackingCode?: string; carrier?: string };
  } catch {
    body = {};
  }
  const trackingCode = String(body.trackingCode ?? "").trim().slice(0, 40);
  const carrier = String(body.carrier ?? "").trim().slice(0, 40);
  try {
    const updated = await markShipped(order, viewer.sub, trackingCode, carrier);
    return jsonOk({ order: updated });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Falha ao enviar.", 400);
  }
}
