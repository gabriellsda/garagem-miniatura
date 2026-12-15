export const MOVE_REASONS = {
  entrada: ["compra", "devolucao", "estoque_inicial", "outro"],
  saida: ["venda", "perda", "troca", "envio", "outro"],
  ajuste: ["contagem", "correcao", "outro"],
} as const;

export type MoveKind = keyof typeof MOVE_REASONS;
export type MoveReason = (typeof MOVE_REASONS)[MoveKind][number];

export const REASON_LABEL: Record<MoveReason, string> = {
  compra: "Compra",
  devolucao: "Devolução",
  estoque_inicial: "Estoque inicial",
  outro: "Outro",
  venda: "Venda",
  perda: "Perda",
  troca: "Troca",
  envio: "Envio",
  contagem: "Contagem",
  correcao: "Correção",
};

export const SHIP_STATUSES = [
  "pending_payment",
  "packing",
  "shipped",
  "in_transit",
  "completed",
  "problem",
  "cancelled",
] as const;

export type ShipStatus = (typeof SHIP_STATUSES)[number];

export function expectedDate(days = 7): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function formatDay(iso: string): string {
  const [y, m, d] = iso.split("-");
  if (!d) return iso;
  return `${d}/${m}/${y}`;
}

export function publicOrderCode(): string {
  return `GM-${Math.floor(1000 + Math.random() * 9000)}`;
}

export type Review = {
  id: string;
  seller_id: string;
  author: string;
  rating: number;
  text: string;
  created_at: string;
};

export type Account = {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  terms_accepted_at: string | null;
};

export type CartLine = { listingId: string; qty: number };

export const SAMPLE_BUYER = {
  name: "Marina Costa",
  contact: "(91) 98888-1212",
  city: "Belém, PA",
  address: "Tv. Padre Eutíquio, 100, Belém — PA, 66019-000",
};

export function seriesKey(series: string): string {
  const left = series.split("·")[0]?.trim() ?? series;
  return left;
}
