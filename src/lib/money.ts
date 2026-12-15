export function brl(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export function brlRange(minCents: number, maxCents: number): string {
  if (minCents === maxCents) return brl(minCents);
  return `${brl(minCents)} — ${brl(maxCents)}`;
}

export function copiesLabel(count: number): string {
  return count === 1 ? "1 cópia" : `${count} cópias`;
}

export const PLATFORM_FEE_RATE = 0.07;

export function platformFeeCents(priceCents: number): number {
  return Math.round(priceCents * PLATFORM_FEE_RATE);
}

export function platformFeeLabel(): string {
  return "7%";
}

export function sellerPayoutCents(priceCents: number, shippingCents: number): number {
  return priceCents + shippingCents - platformFeeCents(priceCents);
}

export function parseReais(input: string): number | null {
  const cleaned = input.trim().replace(/\s/g, "").replace("R$", "").replace(/\./g, "").replace(",", ".");
  if (!cleaned) return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}
