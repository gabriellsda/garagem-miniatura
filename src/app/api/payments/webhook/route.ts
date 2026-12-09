import { jsonError, jsonOk } from "@/lib/csrf";
import { fetchMercadoPagoPayment, verifyMercadoPagoSignature, webhookSecretConfigured } from "@/lib/payments";
import { markHeld } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > 20_000) return jsonError("Payload grande demais.", 413);
  if (!process.env.MERCADOPAGO_ACCESS_TOKEN?.trim()) {
    return jsonError("Webhook indisponível sem Mercado Pago.", 503);
  }
  if (!webhookSecretConfigured() || !verifyMercadoPagoSignature(request, raw)) {
    return jsonError("Assinatura inválida.", 401);
  }

  let payload: { data?: { id?: string | number }; type?: string; action?: string };
  try {
    payload = JSON.parse(raw) as { data?: { id?: string | number }; type?: string; action?: string };
  } catch {
    return jsonError("JSON inválido.", 400);
  }

  const paymentId = payload.data?.id != null ? String(payload.data.id) : "";
  if (!/^\d{6,20}$/.test(paymentId)) return jsonOk({ ignored: true });

  const payment = await fetchMercadoPagoPayment(paymentId);
  if (!payment) return jsonError("Pagamento não encontrado no Mercado Pago.", 404);
  if (
    payment.status === "approved" &&
    payment.externalReference &&
    /^ord_[a-f0-9]{10,32}$/.test(payment.externalReference)
  ) {
    await markHeld(
      payment.externalReference,
      "mercadopago",
      "Pagamento aprovado no Mercado Pago. Valor retido em custódia.",
    );
  }
  return jsonOk({ ok: true });
}
