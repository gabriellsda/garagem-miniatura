import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { addReview } from "@/lib/store";
import { activeAccount } from "@/lib/account-session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  const account = await activeAccount();
  if (!account) return jsonError("Entre na conta para avaliar.", 401);
  let body: { sellerId?: string; rating?: unknown; text?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError("JSON inválido.", 400);
  }
  try {
    const review = await addReview({
      sellerId: String(body.sellerId ?? ""),
      author: account.name,
      rating: Number(body.rating),
      text: String(body.text ?? ""),
    });
    return jsonOk(review, 201);
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Falha na avaliação.", 400);
  }
}
