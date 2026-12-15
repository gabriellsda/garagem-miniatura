import { createHash } from "node:crypto";
import { normalizeLot, type InventoryMovement, type Listing, type Order, type OrderEvent } from "./catalog";
import { newId } from "./ids";
import {
  expectedDate,
  publicOrderCode,
  SAMPLE_BUYER,
  type Account,
  type CartLine,
  type MoveKind,
  type MoveReason,
  type Review,
} from "./market";
import { platformFeeCents } from "./money";
import { SAMPLE_LISTINGS, SAMPLE_REVIEWS, SAMPLE_SELLERS } from "./seed-data";
import type { Viewer } from "./viewer";

const SAMPLE_CREATED_AT = "2026-01-01T12:00:00.000Z";
const sellers = new Map(SAMPLE_SELLERS.map((seller) => [seller.id, seller]));

function hashPassword(password: string): string {
  return createHash("sha256").update(`gm:${password}`).digest("hex");
}

function toListing(car: (typeof SAMPLE_LISTINGS)[number]): Listing {
  const seller = sellers.get(car.sellerId);
  return {
    id: car.id,
    seller_id: car.sellerId,
    title: car.title,
    series: car.series,
    year: car.year,
    lot: normalizeLot("lot" in car ? car.lot : undefined),
    scale: "1:64",
    condition: car.condition,
    rarity: car.rarity,
    silhouette: car.silhouette,
    color: car.color,
    accent: car.accent,
    description: car.description,
    price_cents: car.priceCents,
    shipping_cents: car.shippingCents,
    stock: Number(car.stock),
    status: "active",
    sample: true,
    created_at: SAMPLE_CREATED_AT,
    seller_name: seller?.name,
    seller_city: seller?.city,
    cost_cents: car.costCents,
    location: car.location,
    family: car.family,
  };
}

type Market = {
  listings: Listing[];
  orders: Order[];
  events: OrderEvent[];
  movements: InventoryMovement[];
  reviews: Review[];
  accounts: Account[];
};

const cache = globalThis as unknown as { gmMarket?: Market };

function seedMovements(listings: Listing[]): InventoryMovement[] {
  return listings.map((listing) => ({
    id: `inv_${listing.id}`,
    listing_id: listing.id,
    seller_id: listing.seller_id,
    order_id: null,
    kind: "entrada" as const,
    quantity: listing.stock,
    balance_after: listing.stock,
    note: "Estoque inicial de amostra",
    reason: "estoque_inicial",
    created_at: SAMPLE_CREATED_AT,
    listing_title: listing.title,
  }));
}

function fresh(): Market {
  const listings = SAMPLE_LISTINGS.map(toListing);
  return {
    listings,
    orders: [],
    events: [],
    movements: seedMovements(listings),
    reviews: SAMPLE_REVIEWS.map((row) => ({ ...row })),
    accounts: [
      {
        id: "acc_marina",
        email: "cliente@garagem.local",
        password_hash: hashPassword("cliente123"),
        name: "Marina Costa",
        terms_accepted_at: "2026-01-15T12:00:00.000Z",
      },
    ],
  };
}

function market(): Market {
  cache.gmMarket ??= fresh();
  return cache.gmMarket;
}

function nowIso() {
  return new Date().toISOString();
}

function listingById(id: string): Listing | undefined {
  return market().listings.find((row) => row.id === id);
}

export async function ensureSeeded(): Promise<void> {}
export async function ensureInventory(): Promise<void> {}
export async function upsertProfile(_viewer: Viewer, _city?: string): Promise<void> {}

export type ListingFilters = {
  q?: string;
  rarity?: string;
  condition?: string;
  sellerId?: string;
  series?: string;
  city?: string;
  minCents?: number;
  maxCents?: number;
  year?: number;
  lot?: string;
};

export async function listListings(filters: ListingFilters): Promise<Listing[]> {
  const needle = filters.q?.trim().toLowerCase();
  return market()
    .listings.filter((listing) => {
      if (filters.sellerId && listing.seller_id !== filters.sellerId) return false;
      if (!filters.sellerId && (listing.status !== "active" || listing.stock <= 0)) return false;
      if (needle) {
        const hay = `${listing.title} ${listing.series} ${listing.description}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      if (filters.rarity && listing.rarity !== filters.rarity) return false;
      if (filters.condition && listing.condition !== filters.condition) return false;
      if (filters.series && listing.series !== filters.series) return false;
      if (typeof filters.year === "number" && listing.year !== filters.year) return false;
      if (filters.lot && normalizeLot(listing.lot) !== normalizeLot(filters.lot)) return false;
      if (filters.city && (listing.seller_city ?? "") !== filters.city) return false;
      if (typeof filters.minCents === "number" && listing.price_cents < filters.minCents) return false;
      if (typeof filters.maxCents === "number" && listing.price_cents > filters.maxCents) return false;
      return true;
    })
    .slice(0, 200);
}

export async function getListing(id: string): Promise<Listing | null> {
  return listingById(id) ?? null;
}

export async function createListing(
  seller: Viewer,
  input: {
    title: string;
    series: string;
    year: number;
    lot?: string;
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
  const stock = Math.max(1, Math.min(99, Math.floor(input.stock)));
  const listing: Listing = {
    id: newId("car"),
    seller_id: seller.sub,
    title: input.title,
    series: input.series,
    year: input.year,
    lot: normalizeLot(input.lot),
    scale: "1:64",
    condition: input.condition,
    rarity: input.rarity,
    silhouette: input.silhouette,
    color: input.color,
    accent: input.accent,
    description: input.description,
    price_cents: input.priceCents,
    shipping_cents: input.shippingCents,
    stock,
    status: "active",
    sample: false,
    created_at: nowIso(),
    seller_name: seller.name,
    seller_city: input.city,
    cost_cents: 0,
    location: "",
    family: newId("fam"),
  };
  market().listings.unshift(listing);
  pushMove(listing, "entrada", stock, "estoque_inicial", "Entrada inicial do anúncio", null);
  return listing;
}

function decorateOrder(order: Order): Order {
  const listing = listingById(order.listing_id);
  const seller = sellers.get(order.seller_id);
  return {
    ...order,
    listing_color: listing?.color,
    listing_accent: listing?.accent,
    listing_silhouette: listing?.silhouette,
    listing_rarity: listing?.rarity,
    listing_year: listing?.year,
    seller_name: seller?.name ?? order.seller_name,
  };
}

export async function getOrder(id: string): Promise<Order | null> {
  const row = market().orders.find((order) => order.id === id || order.public_code === id);
  return row ? decorateOrder(row) : null;
}

export async function getOrdersByCode(code: string): Promise<Order[]> {
  return market()
    .orders.filter((order) => order.public_code === code)
    .map(decorateOrder);
}

export async function listOrdersFor(viewerId: string, role: "buyer" | "seller"): Promise<Order[]> {
  return market()
    .orders.filter((order) => (role === "buyer" ? order.buyer_id === viewerId : order.seller_id === viewerId))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map(decorateOrder);
}

export async function listAllOrders(): Promise<Order[]> {
  return [...market().orders].sort((a, b) => b.created_at.localeCompare(a.created_at)).map(decorateOrder);
}

export async function listDisputedOrders(): Promise<Order[]> {
  return market()
    .orders.filter((order) => order.status === "disputed" || order.status === "problem")
    .map(decorateOrder);
}

export async function addEvent(orderId: string, actorId: string, kind: string, message: string) {
  market().events.push({
    id: newId("evt"),
    order_id: orderId,
    actor_id: actorId,
    kind,
    message,
    created_at: nowIso(),
  });
}

export async function listEvents(orderId: string): Promise<OrderEvent[]> {
  return market()
    .events.filter((event) => event.order_id === orderId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

function pushMove(
  listing: Listing,
  kind: MoveKind,
  quantity: number,
  reason: string,
  note: string,
  orderId: string | null,
) {
  market().movements.unshift({
    id: newId("inv"),
    listing_id: listing.id,
    seller_id: listing.seller_id,
    order_id: orderId,
    kind,
    quantity,
    balance_after: listing.stock,
    note,
    reason,
    created_at: nowIso(),
    listing_title: listing.title,
  });
}

function holdStock(listing: Listing, qty: number, orderId: string) {
  if (listing.stock < qty) throw new Error("Estoque insuficiente.");
  listing.stock -= qty;
  listing.status = listing.stock > 0 ? "active" : "sold";
  pushMove(listing, "saida", qty, "envio", "Saída ao separar o pedido", orderId);
}

function releaseStock(listing: Listing, qty: number, orderId: string) {
  listing.stock += qty;
  listing.status = "active";
  pushMove(listing, "entrada", qty, "devolucao", "Devolução por problema ou cancelamento", orderId);
}

function makeOrder(input: {
  listing: Listing;
  buyerId: string;
  buyerName: string;
  qty: number;
  address: string;
  expected: string;
  contact: string;
  city: string;
  code: string;
}): Order {
  const fee = platformFeeCents(input.listing.price_cents) * input.qty;
  const order: Order = {
    id: newId("ord"),
    listing_id: input.listing.id,
    buyer_id: input.buyerId,
    seller_id: input.listing.seller_id,
    title_snapshot: input.listing.title,
    price_cents: input.listing.price_cents * input.qty,
    shipping_cents: input.listing.shipping_cents,
    fee_cents: fee,
    status: "pending_payment",
    tracking_code: null,
    tracking_carrier: null,
    dispute_reason: null,
    resolution_note: null,
    payment_provider: "simulated",
    payment_ref: null,
    paid_at: null,
    shipped_at: null,
    completed_at: null,
    created_at: nowIso(),
    buyer_name: input.buyerName,
    seller_name: input.listing.seller_name,
    public_code: input.code,
    quantity: input.qty,
    address: input.address,
    expected_date: input.expected,
    buyer_contact: input.contact,
    buyer_city: input.city,
    stock_held: false,
  };
  market().orders.unshift(order);
  void addEvent(
    order.id,
    input.buyerId,
    "created",
    `Pedido ${input.code}. Aguardando pagamento. Entrega prevista ${input.expected}.`,
  );
  return order;
}

export async function createOrder(buyer: Viewer, listing: Listing): Promise<Order> {
  if (listing.seller_id === buyer.sub) throw new Error("Você não pode comprar o próprio anúncio.");
  if (listing.status !== "active" || listing.stock < 1) throw new Error("Este carro já foi vendido.");
  const code = publicOrderCode();
  return decorateOrder(
    makeOrder({
      listing,
      buyerId: buyer.sub,
      buyerName: buyer.name,
      qty: 1,
      address: SAMPLE_BUYER.address,
      expected: expectedDate(),
      contact: buyer.email || SAMPLE_BUYER.contact,
      city: listing.seller_city ?? SAMPLE_BUYER.city,
      code,
    }),
  );
}

export async function checkoutCart(input: {
  items: CartLine[];
  buyerId: string;
  buyerName: string;
  contact: string;
  city: string;
  address: string;
  expected?: string;
}): Promise<{ code: string; orders: Order[] }> {
  if (!input.items.length) throw new Error("Carrinho vazio.");
  if (!input.address.trim()) throw new Error("Informe o endereço.");
  const code = publicOrderCode();
  const expected = input.expected || expectedDate();
  const orders: Order[] = [];
  for (const line of input.items) {
    const listing = listingById(line.listingId);
    if (!listing || listing.status !== "active") throw new Error("Anúncio não encontrado.");
    const qty = Math.max(1, Math.min(listing.stock, Math.floor(line.qty) || 1));
    if (qty < 1) throw new Error(`Sem estoque: ${listing.title}.`);
    orders.push(
      makeOrder({
        listing,
        buyerId: input.buyerId,
        buyerName: input.buyerName,
        qty,
        address: input.address.trim(),
        expected,
        contact: input.contact,
        city: input.city,
        code,
      }),
    );
  }
  return { code, orders: orders.map(decorateOrder) };
}

export async function payCheckout(code: string, actorId: string): Promise<Order[]> {
  const orders = market().orders.filter((order) => order.public_code === code);
  if (orders.length === 0) throw new Error("Pedido não encontrado.");
  for (const order of orders) {
    if (order.status !== "pending_payment") continue;
    order.status = "packing";
    order.paid_at = nowIso();
    const listing = listingById(order.listing_id);
    if (listing && !order.stock_held) {
      holdStock(listing, order.quantity ?? 1, order.id);
      order.stock_held = true;
    }
    await addEvent(order.id, actorId, "packing", "Pagamento de amostra recebido. Pedido na lista a separar.");
  }
  return orders.map(decorateOrder);
}

function stockReserved(status: string) {
  return status === "packing" || status === "held" || status === "shipped" || status === "in_transit" || status === "completed";
}

export async function markHeld(orderId: string, actorId: string, note: string): Promise<Order | null> {
  return paySingle(orderId, actorId, note);
}

async function paySingle(orderId: string, actorId: string, note: string): Promise<Order | null> {
  const order = market().orders.find((row) => row.id === orderId);
  if (!order) return null;
  if (order.status !== "pending_payment") return decorateOrder(order);
  order.status = "packing";
  order.paid_at = nowIso();
  const listing = listingById(order.listing_id);
  if (listing && !order.stock_held) {
    holdStock(listing, order.quantity ?? 1, order.id);
    order.stock_held = true;
  }
  await addEvent(orderId, actorId, "packing", note);
  return decorateOrder(order);
}

export async function markShipped(
  order: Order,
  sellerId: string,
  trackingCode: string,
  carrier: string,
): Promise<Order | null> {
  const row = market().orders.find((item) => item.id === order.id);
  if (!row) return null;
  if (row.seller_id !== sellerId) throw new Error("Só o vendedor pode enviar este pedido.");
  if (row.status !== "packing" && row.status !== "held") {
    throw new Error("O pedido precisa estar na lista a separar.");
  }
  row.status = "shipped";
  row.tracking_code = trackingCode || null;
  row.tracking_carrier = carrier || null;
  row.shipped_at = nowIso();
  await addEvent(
    row.id,
    sellerId,
    "shipped",
    carrier ? `Postado via ${carrier}${trackingCode ? ` · ${trackingCode}` : ""}.` : "Marcado como postado.",
  );
  return decorateOrder(row);
}

export async function updateShipment(
  orderId: string,
  sellerId: string,
  input: { status: string; trackingCode?: string; carrier?: string },
): Promise<Order> {
  const row = market().orders.find((item) => item.id === orderId);
  if (!row || row.seller_id !== sellerId) throw new Error("Pedido não encontrado.");
  const listing = listingById(row.listing_id);
  const wasHeld = Boolean(row.stock_held);
  const next = input.status;
  if (next === "in_transit") {
    if (row.status !== "shipped" && row.status !== "in_transit") throw new Error("Poste o pedido antes de marcar em trânsito.");
    row.status = "in_transit";
    await addEvent(row.id, sellerId, "in_transit", "Em trânsito.");
  } else if (next === "completed") {
    row.status = "completed";
    row.completed_at = nowIso();
    await addEvent(row.id, sellerId, "completed", "Marcado como entregue.");
  } else if (next === "problem" || next === "cancelled") {
    if (wasHeld && listing) {
      releaseStock(listing, row.quantity ?? 1, row.id);
      row.stock_held = false;
    }
    row.status = next;
    await addEvent(
      row.id,
      sellerId,
      next,
      next === "problem" ? "Problema no envio. Peças devolvidas ao estoque." : "Pedido cancelado. Peças devolvidas ao estoque.",
    );
  } else if (next === "shipped") {
    return (await markShipped(row, sellerId, input.trackingCode ?? "", input.carrier ?? "")) as Order;
  } else if (next === "packing") {
    if (row.status === "pending_payment") {
      const paid = await paySingle(row.id, sellerId, "Pago e enviado para a lista a separar.");
      if (!paid) throw new Error("Pedido não encontrado.");
      return paid;
    }
  } else {
    throw new Error("Status inválido.");
  }
  if (input.trackingCode) row.tracking_code = input.trackingCode;
  if (input.carrier) row.tracking_carrier = input.carrier;
  return decorateOrder(row);
}

export async function confirmReceipt(order: Order, buyerId: string): Promise<Order | null> {
  const row = market().orders.find((item) => item.id === order.id);
  if (!row) return null;
  if (row.buyer_id !== buyerId) throw new Error("Só o comprador pode confirmar o recebimento.");
  if (!["packing", "held", "shipped", "in_transit"].includes(row.status)) {
    throw new Error("Este pedido não está aguardando confirmação.");
  }
  row.status = "completed";
  row.completed_at = nowIso();
  await addEvent(row.id, buyerId, "completed", "Comprador confirmou o recebimento.");
  return decorateOrder(row);
}

export async function openDispute(order: Order, buyerId: string, reason: string): Promise<Order | null> {
  const row = market().orders.find((item) => item.id === order.id);
  if (!row) return null;
  if (row.buyer_id !== buyerId) throw new Error("Só o comprador pode abrir disputa.");
  row.status = "problem";
  row.dispute_reason = reason;
  await addEvent(row.id, buyerId, "problem", `Problema: ${reason}`);
  return decorateOrder(row);
}

export async function resolveDispute(
  order: Order,
  actorId: string,
  decision: "release" | "refund",
  note: string,
): Promise<Order | null> {
  const row = market().orders.find((item) => item.id === order.id);
  if (!row) return null;
  const listing = listingById(row.listing_id);
  if (decision === "refund" && row.stock_held && listing) {
    releaseStock(listing, row.quantity ?? 1, row.id);
    row.stock_held = false;
    row.status = "refunded";
  } else {
    row.status = "completed";
    row.completed_at = nowIso();
  }
  row.resolution_note = note;
  await addEvent(row.id, actorId, "resolve", note || (decision === "refund" ? "Reembolso" : "Liberação"));
  return decorateOrder(row);
}

export async function cancelUnpaid(order: Order, actorId: string): Promise<Order | null> {
  const row = market().orders.find((item) => item.id === order.id);
  if (!row) return null;
  if (row.status !== "pending_payment") throw new Error("Só pedidos sem pagamento podem ser cancelados assim.");
  if (row.stock_held) {
    const listing = listingById(row.listing_id);
    if (listing) releaseStock(listing, row.quantity ?? 1, row.id);
    row.stock_held = false;
  }
  row.status = "cancelled";
  await addEvent(row.id, actorId, "cancelled", "Pedido cancelado antes do pagamento.");
  return decorateOrder(row);
}

export async function walletFor(_ownerId: string) {
  return {
    availableCents: 0,
    heldCents: 0,
    entries: [] as { id: string; order_id: string | null; kind: string; amount_cents: number; note: string; created_at: string }[],
  };
}

export async function addStock(
  sellerId: string,
  listingId: string,
  quantity: number,
  note: string,
  reason: MoveReason = "compra",
): Promise<Listing> {
  const qty = Math.floor(quantity);
  if (qty < 1 || qty > 99) throw new Error("Quantidade de entrada entre 1 e 99.");
  const listing = listingById(listingId);
  if (!listing || listing.seller_id !== sellerId) throw new Error("Anúncio não encontrado.");
  listing.stock += qty;
  listing.status = "active";
  pushMove(listing, "entrada", qty, reason, note.trim() || "Entrada de estoque", null);
  return listing;
}

export async function recordMovement(
  sellerId: string,
  listingId: string,
  input: { kind: MoveKind; reason: MoveReason; quantity: number; note?: string },
): Promise<Listing> {
  const listing = listingById(listingId);
  if (!listing || listing.seller_id !== sellerId) throw new Error("Anúncio não encontrado.");
  const qty = Math.floor(input.quantity);
  if (qty < 1 || qty > 99) throw new Error("Quantidade inválida.");
  if (input.kind === "entrada") listing.stock += qty;
  else if (input.kind === "saida") {
    if (listing.stock < qty) throw new Error("Estoque insuficiente.");
    listing.stock -= qty;
  }
  listing.status = listing.stock > 0 ? "active" : "sold";
  pushMove(listing, input.kind, qty, input.reason, input.note?.trim() || REASON_FALLBACK[input.reason], null);
  return listing;
}

const REASON_FALLBACK: Record<string, string> = {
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

export async function updateOffer(
  sellerId: string,
  listingId: string,
  input: { priceCents: number; stock: number; costCents?: number; location?: string },
): Promise<Listing> {
  const listing = listingById(listingId);
  if (!listing || listing.seller_id !== sellerId) throw new Error("Anúncio não encontrado.");
  listing.price_cents = input.priceCents;
  listing.stock = input.stock;
  listing.status = input.stock > 0 ? "active" : "sold";
  if (typeof input.costCents === "number") listing.cost_cents = input.costCents;
  if (typeof input.location === "string") listing.location = input.location;
  return listing;
}

export async function listInventory(sellerId: string): Promise<InventoryMovement[]> {
  return market().movements.filter((move) => move.seller_id === sellerId).slice(0, 120);
}

export async function inventorySummary(sellerId: string) {
  const listings = market().listings.filter((listing) => listing.seller_id === sellerId);
  const moves = market().movements.filter((move) => move.seller_id === sellerId);
  const onHand = listings.reduce((sum, listing) => sum + listing.stock, 0);
  const costCents = listings.reduce((sum, listing) => sum + listing.stock * (listing.cost_cents ?? 0), 0);
  const saleCents = listings.reduce((sum, listing) => sum + listing.stock * listing.price_cents, 0);
  const low = listings.filter((listing) => listing.stock <= 1).length;
  return {
    onHand,
    entradas: moves.filter((move) => move.kind === "entrada").reduce((sum, move) => sum + move.quantity, 0),
    saidas: moves.filter((move) => move.kind === "saida").reduce((sum, move) => sum + move.quantity, 0),
    costCents,
    saleCents,
    low,
  };
}

export async function platformRevenueCents(): Promise<number> {
  return 0;
}

export async function listReviews(sellerId: string): Promise<Review[]> {
  return market()
    .reviews.filter((review) => review.seller_id === sellerId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function addReview(input: {
  sellerId: string;
  author: string;
  rating: number;
  text: string;
}): Promise<Review> {
  const rating = Math.max(1, Math.min(5, Math.round(input.rating)));
  const text = input.text.trim().slice(0, 400);
  if (!input.author.trim() || !text) throw new Error("Escreva a avaliação.");
  const review: Review = {
    id: newId("rev"),
    seller_id: input.sellerId,
    author: input.author.trim(),
    rating,
    text,
    created_at: nowIso(),
  };
  market().reviews.unshift(review);
  return review;
}

export async function reviewSummary(sellerId: string) {
  const reviews = await listReviews(sellerId);
  const avg = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;
  return { count: reviews.length, average: avg };
}

export async function findAccount(email: string): Promise<Account | null> {
  const needle = email.trim().toLowerCase();
  return market().accounts.find((account) => account.email === needle) ?? null;
}

export async function getAccount(id: string): Promise<Account | null> {
  return market().accounts.find((account) => account.id === id) ?? null;
}

export async function signIn(email: string, password: string, accepted: boolean): Promise<Account> {
  if (!accepted) throw new Error("Aceite os termos para entrar.");
  const account = await findAccount(email);
  if (!account || account.password_hash !== hashPassword(password)) {
    throw new Error("E-mail ou senha inválidos.");
  }
  account.terms_accepted_at ??= nowIso();
  return account;
}

export async function signUp(email: string, password: string, name: string, accepted: boolean): Promise<Account> {
  if (!accepted) throw new Error("Aceite os termos para criar a conta.");
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new Error("E-mail inválido.");
  if (password.length < 6) throw new Error("Senha com pelo menos 6 caracteres.");
  if (await findAccount(normalized)) throw new Error("Este e-mail já tem conta.");
  const account: Account = {
    id: newId("acc"),
    email: normalized,
    password_hash: hashPassword(password),
    name: name.trim() || normalized.split("@")[0],
    terms_accepted_at: nowIso(),
  };
  market().accounts.push(account);
  return account;
}

export function sellerMeta(id: string) {
  return SAMPLE_SELLERS.find((seller) => seller.id === id) ?? null;
}

export { stockReserved };
