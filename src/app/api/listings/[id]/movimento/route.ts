import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { MOVE_REASONS, type MoveKind, type MoveReason } from "@/lib/market";
import { activeShop } from "@/lib/shop-session";
import { recordMovement } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  const viewer = await optionalViewer(request);
  const shop = activeShop(viewer);
  if (!shop) return jsonError("Entre na loja para registrar movimento.", 401);
  let body: { kind?: string; reason?: string; quantity?: unknown; note?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError("JSON inválido.", 400);
  }
  const kind = body.kind as MoveKind;
  const reason = body.reason as MoveReason;
  if (!MOVE_REASONS[kind]?.includes(reason as never)) return jsonError("Motivo inválido.", 400);
  try {
    const listing = await recordMovement(shop.id, params.id, {
      kind,
      reason,
      quantity: Number(body.quantity),
      note: body.note,
    });
    return jsonOk({ id: listing.id, stock: listing.stock });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Falha no movimento.", 400);
  }
}
