import { CONDITIONS, RARITIES, SILHOUETTES } from "@/lib/catalog";
import { assertSameOrigin, jsonError, jsonOk } from "@/lib/csrf";
import { parseReais } from "@/lib/money";
import { createListing, listListings } from "@/lib/store";
import { requirePerson } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const listings = await listListings({
    q: url.searchParams.get("q") ?? undefined,
    rarity: url.searchParams.get("rarity") ?? undefined,
    condition: url.searchParams.get("condition") ?? undefined,
  });
  return jsonOk({ listings });
}

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;
  const viewer = await requirePerson(request);
  if (viewer instanceof Response) return viewer;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonError("JSON inválido.", 400);
  }

  const title = String(body.title ?? "").trim();
  const series = String(body.series ?? "").trim();
  const description = String(body.description ?? "").trim();
  const year = Number(body.year);
  const condition = String(body.condition ?? "");
  const rarity = String(body.rarity ?? "");
  const silhouette = String(body.silhouette ?? "coupe");
  const color = String(body.color ?? "#d01212");
  const accent = String(body.accent ?? "#f5c400");
  const city = String(body.city ?? "").trim().slice(0, 80);
  const priceCents = parseReais(String(body.price ?? ""));
  const shippingCents = parseReais(String(body.shipping ?? "0"));

  if (title.length < 4 || title.length > 80) return jsonError("Título entre 4 e 80 caracteres.", 400);
  if (series.length < 2 || series.length > 80) return jsonError("Série inválida.", 400);
  if (description.length < 20 || description.length > 1200) {
    return jsonError("Descrição entre 20 e 1.200 caracteres.", 400);
  }
  if (!Number.isInteger(year) || year < 1968 || year > 2026) return jsonError("Ano inválido.", 400);
  if (!CONDITIONS.some((item) => item.id === condition)) return jsonError("Estado inválido.", 400);
  if (!RARITIES.some((item) => item.id === rarity)) return jsonError("Raridade inválida.", 400);
  if (!SILHOUETTES.some((item) => item.id === silhouette)) return jsonError("Silhueta inválida.", 400);
  if (!/^#[0-9a-fA-F]{6}$/.test(color) || !/^#[0-9a-fA-F]{6}$/.test(accent)) {
    return jsonError("Cores inválidas.", 400);
  }
  if (priceCents === null || priceCents < 500 || priceCents > 5000000) {
    return jsonError("Preço entre R$ 5,00 e R$ 50.000,00.", 400);
  }
  if (shippingCents === null || shippingCents > 20000) return jsonError("Frete inválido.", 400);
  const stock = Number(body.stock ?? 1);
  if (!Number.isInteger(stock) || stock < 1 || stock > 99) {
    return jsonError("Estoque inicial entre 1 e 99.", 400);
  }

  const listing = await createListing(viewer, {
    title,
    series,
    year,
    condition,
    rarity,
    silhouette,
    color,
    accent,
    description,
    priceCents,
    shippingCents,
    city,
    stock,
  });
  return jsonOk({ id: listing.id }, 201);
}
