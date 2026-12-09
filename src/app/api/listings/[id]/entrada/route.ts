import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { addStock } from "@/lib/store";
import { requirePerson } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  const viewer = await requirePerson(request);
  if (viewer instanceof Response) return viewer;

  let body: { quantity?: unknown; note?: unknown };
  try {
    body = (await request.json()) as { quantity?: unknown; note?: unknown };
  } catch {
    return jsonError("JSON inválido.", 400);
  }
  const quantity = Number(body.quantity);
  const note = String(body.note ?? "").trim().slice(0, 160);
  if (!Number.isInteger(quantity)) return jsonError("Quantidade inválida.", 400);
  try {
    const listing = await addStock(viewer.sub, params.id, quantity, note);
    return jsonOk({ id: listing.id, stock: listing.stock });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Falha na entrada.", 400);
  }
}
