export const CONDITIONS = [
  { id: "lacrado", label: "Lacrado" },
  { id: "mint", label: "Mint" },
  { id: "excelente", label: "Excelente" },
  { id: "bom", label: "Bom" },
  { id: "jogado", label: "Jogado" },
] as const;

export const RARITIES = [
  { id: "mainline", label: "Mainline" },
  { id: "premium", label: "Premium" },
  { id: "th", label: "Treasure Hunt" },
  { id: "sth", label: "Super Treasure Hunt" },
  { id: "rlc", label: "RLC" },
] as const;

export const SILHOUETTES = [
  { id: "coupe", label: "Cupê" },
  { id: "muscle", label: "Muscle" },
  { id: "bus", label: "Van / Bus" },
  { id: "truck", label: "Pickup" },
  { id: "openwheel", label: "Open wheel" },
] as const;

export type ConditionId = (typeof CONDITIONS)[number]["id"];
export type RarityId = (typeof RARITIES)[number]["id"];
export type SilhouetteId = (typeof SILHOUETTES)[number]["id"];

export function labelOf<T extends { id: string; label: string }>(
  list: readonly T[],
  id: string,
): string {
  return list.find((item) => item.id === id)?.label ?? id;
}

export type Listing = {
  id: string;
  seller_id: string;
  title: string;
  series: string;
  year: number;
  lot?: string;
  scale: string;
  condition: string;
  rarity: string;
  silhouette: string;
  color: string;
  accent: string;
  description: string;
  price_cents: number;
  shipping_cents: number;
  stock: number;
  status: string;
  sample: boolean;
  created_at: string;
  seller_name?: string;
  seller_city?: string;
  cost_cents?: number;
  location?: string;
  family?: string;
};

/** Peg/case letter for that year, when known. Empty if we do not have it. */
export function normalizeLot(value: unknown): string | undefined {
  const lot = String(value ?? "")
    .trim()
    .toUpperCase();
  if (!lot) return undefined;
  if (!/^[A-Z][A-Z0-9]?$/.test(lot)) return undefined;
  return lot;
}

export function yearLotLabel(year: number, lot?: string | null): string {
  const code = normalizeLot(lot);
  return code ? `${year} · lote ${code}` : String(year);
}

/** 2026 lots the user remembers. Not a complete case list. */
export const SAMPLE_YEAR_LOTS: { year: number; lots: string[] }[] = [
  { year: 2026, lots: ["J", "K", "L"] },
];

export function lotPath(year: number | string, lot: string): string {
  const code = normalizeLot(lot) ?? String(lot).trim().toUpperCase();
  return `/lotes/${year}/${code.toLowerCase()}`;
}

export function parseLotParam(year: string, lot: string): { year: number; lot: string } | null {
  const y = Number(year);
  const code = normalizeLot(lot);
  if (!Number.isInteger(y) || y < 1968 || !code) return null;
  return { year: y, lot: code };
}

export type InventoryMovement = {
  id: string;
  listing_id: string;
  seller_id: string;
  order_id: string | null;
  kind: "entrada" | "saida" | "ajuste";
  quantity: number;
  balance_after: number;
  note: string;
  reason?: string;
  created_at: string;
  listing_title?: string;
};

export type Order = {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  title_snapshot: string;
  price_cents: number;
  shipping_cents: number;
  fee_cents: number;
  status: string;
  tracking_code: string | null;
  tracking_carrier: string | null;
  dispute_reason: string | null;
  resolution_note: string | null;
  payment_provider: string;
  payment_ref: string | null;
  paid_at: string | null;
  shipped_at: string | null;
  completed_at: string | null;
  created_at: string;
  listing_color?: string;
  listing_accent?: string;
  listing_silhouette?: string;
  listing_rarity?: string;
  listing_year?: number;
  buyer_name?: string;
  seller_name?: string;
  public_code?: string | null;
  quantity?: number;
  address?: string | null;
  expected_date?: string | null;
  buyer_contact?: string | null;
  buyer_city?: string | null;
  stock_held?: boolean;
};

export type OrderEvent = {
  id: string;
  order_id: string;
  actor_id: string;
  kind: string;
  message: string;
  created_at: string;
};

export const ORDER_STATUS_LABEL: Record<string, string> = {
  pending_payment: "Aguardando pagamento",
  packing: "A separar",
  held: "Pago · a separar",
  shipped: "Postado",
  in_transit: "Em trânsito",
  completed: "Entregue",
  problem: "Problema",
  disputed: "Em disputa",
  refunded: "Reembolsado",
  cancelled: "Cancelado",
};
