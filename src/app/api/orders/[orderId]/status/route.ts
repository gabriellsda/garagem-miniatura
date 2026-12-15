import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { activeShop } from "@/lib/shop-session";
import { updateShipment } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { orderId: string } }) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  const viewer = await optionalViewer(request);
  const shop = activeShop(viewer);
  if (!shop) return jsonError("Entre na loja para atualizar o envio.", 401);
  let body: { status?: string; trackingCode?: string; carrier?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError("JSON inválido.", 400);
  }
  try {
    const order = await updateShipment(params.orderId, shop.id, {
      status: String(body.status ?? ""),
      trackingCode: body.trackingCode,
      carrier: body.carrier,
    });
    return jsonOk({ id: order.id, status: order.status });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Falha ao atualizar envio.", 400);
  }
}
