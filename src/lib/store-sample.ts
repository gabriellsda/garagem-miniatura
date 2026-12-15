import type { InventoryMovement, Listing, Order, OrderEvent } from "./catalog";
import { SAMPLE_LISTINGS, SAMPLE_SELLERS } from "./seed-data";
import type { Viewer } from "./viewer";

const SAMPLE_CREATED_AT = "2026-01-01T12:00:00.000Z";
const sellers = new Map(SAMPLE_SELLERS.map((seller) => [seller.id, seller]));

function toListing(car: (typeof SAMPLE_LISTINGS)[number]): Listing {
  const seller = sellers.get(car.sellerId);
  return {
    id: car.id,
    seller_id: car.sellerId,
    title: car.title,
    series: car.series,
    year: car.year,
    scale: "1:64",
    condition: car.condition,
    rarity: car.rarity,
    silhouette: car.silhouette,
    color: car.color,
    accent: car.accent,
    description: car.description,
    price_cents: car.priceCents,
    shipping_cents: car.shippingCents,
    stock: "stock" in car ? Number(car.stock) : 1,
    status: "active",
    sample: true,
    created_at: SAMPLE_CREATED_AT,
    seller_name: seller?.name,
    seller_city: seller?.city,
  };
}

const cache = globalThis as unknown as { gmCatalog?: Listing[] };

function catalog(): Listing[] {
  cache.gmCatalog ??= SAMPLE_LISTINGS.map(toListing);
  return cache.gmCatalog;
}

function unavailable(): never {
  throw new Error("Pedidos e anúncios reais precisam de Postgres ou Firestore.");
}

export async function ensureSeeded(): Promise<void> {}
export async function ensureInventory(): Promise<void> {}
export async function upsertProfile(_viewer: Viewer, _city?: string): Promise<void> {}

export async function listListings(filters: {
  q?: string;
  rarity?: string;
  condition?: string;
  sellerId?: string;
}): Promise<Listing[]> {
  const needle = filters.q?.trim().toLowerCase();
  return catalog().filter((listing) => {
    if (filters.sellerId && listing.seller_id !== filters.sellerId) return false;
    if (!filters.sellerId && (listing.status !== "active" || listing.stock <= 0)) return false;
    if (needle) {
      const hay = `${listing.title} ${listing.series} ${listing.description}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    if (filters.rarity && listing.rarity !== filters.rarity) return false;
    if (filters.condition && listing.condition !== filters.condition) return false;
    return true;
  }).slice(0, 80);
}

export async function getListing(id: string): Promise<Listing | null> {
  return catalog().find((listing) => listing.id === id) ?? null;
}

export async function createListing(
  _seller: Viewer,
  _input: {
    title: string;
    series: string;
    year: number;
    condition: string;
    rarity: string;
    silhouette: string;
    color: string;
    accent: string;
    description: string;
    priceCents: number;
    shippingCents: number;
    city: string;
    stock: number;
  },
): Promise<Listing> {
  return unavailable();
}

export async function getOrder(_id: string): Promise<Order | null> {
  return null;
}

export async function listOrdersFor(_viewerId: string, _role: "buyer" | "seller"): Promise<Order[]> {
  return [];
}

export async function listDisputedOrders(): Promise<Order[]> {
  return [];
}

export async function addEvent(_orderId: string, _actorId: string, _kind: string, _message: string) {}

export async function listEvents(_orderId: string): Promise<OrderEvent[]> {
  return [];
}

export async function createOrder(_buyer: Viewer, _listing: Listing): Promise<Order> {
  return unavailable();
}

export async function markHeld(_orderId: string, _actorId: string, _note: string): Promise<Order | null> {
  return unavailable();
}

export async function markShipped(
  _order: Order,
  _sellerId: string,
  _trackingCode: string,
  _carrier: string,
): Promise<Order | null> {
  return unavailable();
}

export async function confirmReceipt(_order: Order, _buyerId: string): Promise<Order | null> {
  return unavailable();
}

export async function openDispute(_order: Order, _buyerId: string, _reason: string): Promise<Order | null> {
  return unavailable();
}

export async function resolveDispute(
  _order: Order,
  _actorId: string,
  _decision: "release" | "refund",
  _note: string,
): Promise<Order | null> {
  return unavailable();
}

export async function cancelUnpaid(_order: Order, _actorId: string): Promise<Order | null> {
  return unavailable();
}

export async function walletFor(_ownerId: string) {
  return { availableCents: 0, heldCents: 0, entries: [] as { id: string; order_id: string | null; kind: string; amount_cents: number; note: string; created_at: string }[] };
}

export async function addStock(
  _sellerId: string,
  _listingId: string,
  _quantity: number,
  _note: string,
): Promise<Listing> {
  return unavailable();
}

export async function updateOffer(
  sellerId: string,
  listingId: string,
  input: { priceCents: number; stock: number },
): Promise<Listing> {
  const listing = catalog().find((row) => row.id === listingId);
  if (!listing || listing.seller_id !== sellerId) throw new Error("Anúncio não encontrado.");
  listing.price_cents = input.priceCents;
  listing.stock = input.stock;
  listing.status = input.stock > 0 ? "active" : "sold";
  return listing;
}

export async function listInventory(_sellerId: string): Promise<InventoryMovement[]> {
  return [];
}

export async function inventorySummary(_sellerId: string) {
  return { onHand: 0, entradas: 0, saidas: 0 };
}

export async function platformRevenueCents(): Promise<number> {
  return 0;
}
