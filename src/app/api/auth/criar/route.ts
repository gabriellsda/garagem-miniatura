import { cookies } from "next/headers";
import { ACCOUNT_COOKIE } from "@/lib/account-session";
import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { signUp } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  let body: { email?: string; password?: string; name?: string; accepted?: boolean };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError("JSON inválido.", 400);
  }
  try {
    const account = await signUp(
      String(body.email ?? ""),
      String(body.password ?? ""),
      String(body.name ?? ""),
      body.accepted === true,
    );
    cookies().set(ACCOUNT_COOKIE, account.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return jsonOk({ id: account.id, email: account.email, name: account.name });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Não foi possível criar a conta.", 400);
  }
}
