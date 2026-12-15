import { cookies } from "next/headers";
import { ACCOUNT_COOKIE } from "@/lib/account-session";
import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { SAMPLE_BUYER } from "@/lib/market";
import { checkoutCart, getAccount } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  let body: {
    items?: { listingId: string; qty: number }[];
    name?: string;
    contact?: string;
    city?: string;
    address?: string;
    expected?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError("JSON inválido.", 400);
  }
  const accountId = cookies().get(ACCOUNT_COOKIE)?.value ?? "";
  const account = accountId ? await getAccount(accountId) : null;
  try {
    const result = await checkoutCart({
      items: Array.isArray(body.items) ? body.items : [],
      buyerId: account?.id ?? "guest",
      buyerName: String(body.name ?? account?.name ?? SAMPLE_BUYER.name).trim(),
      contact: String(body.contact ?? SAMPLE_BUYER.contact).trim(),
      city: String(body.city ?? SAMPLE_BUYER.city).trim(),
      address: String(body.address ?? SAMPLE_BUYER.address).trim(),
      expected: body.expected,
    });
    return jsonOk({ code: result.code, orderIds: result.orders.map((order) => order.id) }, 201);
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Falha no checkout.", 400);
  }
}
