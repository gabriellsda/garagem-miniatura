import { cookies } from "next/headers";
import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { SHOP_COOKIE, shopById } from "@/lib/shop-session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  let body: { sellerId?: string };
  try {
    body = (await request.json()) as { sellerId?: string };
  } catch {
    return jsonError("JSON inválido.", 400);
  }
  const shop = shopById(String(body.sellerId ?? ""));
  if (!shop) return jsonError("Loja não encontrada.", 404);
  cookies().set(SHOP_COOKIE, shop.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return jsonOk({ id: shop.id, name: shop.name });
}
