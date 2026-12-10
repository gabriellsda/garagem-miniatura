/**
 * Payment intermediary.
 *
 * Production path: Mercado Pago Checkout Pro (most common intermediador in Brazil).
 * Local / unpublished path: simulated escrow checkout, labeled as sample data.
 *
 * Swap candidates: Mercado Pago, PagSeguro, Stripe Connect.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { sql } from "./db";
import type { Order } from "./catalog";

const MP_TOKEN = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim() ?? "";
const MP_WEBHOOK_SECRET = process.env.MERCADOPAGO_WEBHOOK_SECRET?.trim() ?? "";

export type CheckoutSession = {
  provider: "mercadopago" | "simulated";
  checkoutUrl: string;
  paymentRef: string;
};

export function paymentProviderReady(): boolean {
  return MP_TOKEN.length > 0;
}

export function isPublishedHost(): boolean {
  return Boolean(process.env.CURSOR_APP_ID?.trim() || process.env.VERCEL);
}

export function simulatedPaymentsAllowed(): boolean {
  return !isPublishedHost() && MP_TOKEN.length === 0;
}

export function publicOrigin(request: Request): string {
  const origin = request.headers.get("origin");
  if (origin && origin !== "null") return origin.replace(/\/$/, "");
  return "http://127.0.0.1:3000";
}

export async function createCheckout(
  request: Request,
  order: Order,
): Promise<CheckoutSession> {
  if (!MP_TOKEN) {
    if (isPublishedHost()) {
      throw new Error("Pagamento real não configurado. Defina o token do Mercado Pago.");
    }
    const paymentRef = `sim_${order.id}`;
    await sql("update orders set payment_ref = $2 where id = $1", [order.id, paymentRef]);
    return {
      provider: "simulated",
      checkoutUrl: `/pagamento/simulado/${order.id}`,
      paymentRef,
    };
  }

  const origin = publicOrigin(request);
  const body = {
    items: [
      {
        title: `Garagem Miniatura · ${order.title_snapshot}`.slice(0, 250),
        quantity: 1,
        currency_id: "BRL",
        unit_price: Number(((order.price_cents + order.shipping_cents) / 100).toFixed(2)),
      },
    ],
    external_reference: order.id,
    statement_descriptor: "GARAGEMMINI",
    auto_return: "approved",
    back_urls: {
      success: `${origin}/pagamento/retorno?order=${order.id}`,
      failure: `${origin}/pagamento/retorno?order=${order.id}`,
      pending: `${origin}/pagamento/retorno?order=${order.id}`,
    },
    notification_url: `${origin}/api/payments/webhook`,
    metadata: { order_id: order.id },
  };

  const response = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: {
      authorization: `Bearer ${MP_TOKEN}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Mercado Pago recusou o checkout (${response.status}): ${detail.slice(0, 180)}`);
  }

  const payload = (await response.json()) as { id?: string; init_point?: string; sandbox_init_point?: string };
  const paymentRef = payload.id ?? `mp_${order.id}`;
  const checkoutUrl = payload.init_point || payload.sandbox_init_point;
  if (!checkoutUrl) {
    throw new Error("Mercado Pago não devolveu URL de checkout.");
  }
  await sql("update orders set payment_ref = $2, payment_provider = $3 where id = $1", [
    order.id,
    paymentRef,
    "mercadopago",
  ]);
  return { provider: "mercadopago", checkoutUrl, paymentRef };
}

export function webhookSecretConfigured(): boolean {
  return MP_WEBHOOK_SECRET.length > 0;
}

export function verifyMercadoPagoSignature(request: Request, rawBody: string): boolean {
  if (!MP_WEBHOOK_SECRET) return false;
  const signature = request.headers.get("x-signature") ?? "";
  const requestId = request.headers.get("x-request-id") ?? "";
  const parts = Object.fromEntries(
    signature.split(",").map((part) => {
      const [k, v] = part.split("=");
      return [k?.trim() ?? "", v?.trim() ?? ""];
    }),
  );
  const ts = parts.ts ?? "";
  const hash = parts.v1 ?? "";
  if (!ts || !hash) return false;
  const dataId = extractDataId(rawBody);
  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;
  const expected = hmacSha256Hex(MP_WEBHOOK_SECRET, manifest);
  return signaturesMatch(expected, hash);
}

function extractDataId(rawBody: string): string {
  try {
    const parsed = JSON.parse(rawBody) as { data?: { id?: string | number } };
    return String(parsed.data?.id ?? "");
  } catch {
    return "";
  }
}

function hmacSha256Hex(secret: string, payload: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

function signaturesMatch(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export async function fetchMercadoPagoPayment(paymentId: string): Promise<{
  status: string;
  externalReference: string;
} | null> {
  if (!MP_TOKEN) return null;
  if (!/^\d{6,20}$/.test(paymentId)) return null;
  const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
    headers: { authorization: `Bearer ${MP_TOKEN}` },
  });
  if (!response.ok) return null;
  const payload = (await response.json()) as {
    status?: string;
    external_reference?: string;
  };
  return {
    status: payload.status ?? "",
    externalReference: payload.external_reference ?? "",
  };
}
