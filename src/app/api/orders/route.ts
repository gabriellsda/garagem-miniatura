import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { createCheckout, isPublishedHost, paymentProviderReady } from "@/lib/payments";
import { createOrder, getListing } from "@/lib/store";
import { requirePerson } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  const viewer = await requirePerson(request);
  if (viewer instanceof Response) return viewer;

  let body: { listingId?: string };
  try {
    body = (await request.json()) as { listingId?: string };
  } catch {
    return jsonError("JSON inválido.", 400);
  }
  const listingId = String(body.listingId ?? "");
  const listing = await getListing(listingId);
  if (!listing) return jsonError("Anúncio não encontrado.", 404);
  if (isPublishedHost() && !paymentProviderReady()) {
    return jsonError("Pagamento real não configurado.", 503);
  }

  try {
    const order = await createOrder(viewer, listing);
    const checkout = await createCheckout(request, order);
    return jsonOk({ orderId: order.id, checkoutUrl: checkout.checkoutUrl, provider: checkout.provider }, 201);
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Falha ao criar pedido.", 400);
  }
}
