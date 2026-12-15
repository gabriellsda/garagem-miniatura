import { cookies } from "next/headers";
import { ACCOUNT_COOKIE } from "@/lib/account-session";
import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { payCheckout } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  let body: { code?: string };
  try {
    body = (await request.json()) as { code?: string };
  } catch {
    return jsonError("JSON inválido.", 400);
  }
  const code = String(body.code ?? "").trim().toUpperCase();
  if (!code.startsWith("GM-")) return jsonError("Código inválido.", 400);
  const actor = cookies().get(ACCOUNT_COOKIE)?.value ?? "guest";
  try {
    const orders = await payCheckout(code, actor);
    return jsonOk({ code, status: orders[0]?.status, count: orders.length });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Falha no pagamento de amostra.", 400);
  }
}
