import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { parseReais } from "@/lib/money";
import { activeShop } from "@/lib/shop-session";
import { getListing, updateOffer } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  const viewer = await optionalViewer(request);
  const shop = activeShop(viewer);
  if (!shop) return jsonError("Entre na loja para alterar preço e estoque.", 401);

  let body: { price?: string; stock?: unknown };
  try {
    body = (await request.json()) as { price?: string; stock?: unknown };
  } catch {
    return jsonError("JSON inválido.", 400);
  }
  const listing = await getListing(params.id);
  if (!listing || listing.seller_id !== shop.id) return jsonError("Anúncio não encontrado.", 404);
  const priceCents = parseReais(String(body.price ?? ""));
  const stock = Number(body.stock);
  if (priceCents === null || priceCents < 500 || priceCents > 5000000) {
    return jsonError("Preço entre R$ 5,00 e R$ 50.000,00.", 400);
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 99) return jsonError("Estoque entre 0 e 99.", 400);
  const updated = await updateOffer(shop.id, listing.id, { priceCents, stock });
  return jsonOk({ id: updated.id, price_cents: updated.price_cents, stock: updated.stock });
}
