import { sql } from "./db";
import type { InventoryMovement, Listing, Order, OrderEvent } from "./catalog";
import { platformFeeCents } from "./money";
import { newId } from "./ids";
import { MARKETPLACE_MARKER_LISTING_ID, SAMPLE_LISTINGS, SAMPLE_SELLERS } from "./seed-data";
import type { Viewer } from "./viewer";

export async function ensureSeeded(): Promise<void> {
  const marker = await sql<{ id: string }>("select id from listings where id = $1", [
    MARKETPLACE_MARKER_LISTING_ID,
  ]);
  if (marker.length > 0) return;

  await sql(
    "delete from inventory_movements where listing_id in (select id from listings where sample = true)",
  );
  await sql("delete from listings where sample = true");

  for (const seller of SAMPLE_SELLERS) {
    await sql(
      "insert into profiles (id, display_name, email, city) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [seller.id, seller.name, seller.email, seller.city],
    );
  }
  for (const car of SAMPLE_LISTINGS) {
    await sql(
      `insert into listings (
        id, seller_id, title, series, year, lot, scale, condition, rarity, silhouette,
        color, accent, description, price_cents, shipping_cents, stock, status, sample
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'active', true)`,
      [
        car.id,
        car.sellerId,
        car.title,
        car.series,
        car.year,
        "lot" in car && typeof car.lot === "string" ? car.lot : "",
        "1:64",
        car.condition,
        car.rarity,
        car.silhouette,
        car.color,
        car.accent,
        car.description,
        car.priceCents,
        car.shippingCents,
        "stock" in car ? Number(car.stock) : 1,
      ],
    );
    await insertMovement({
      listingId: car.id,
      sellerId: car.sellerId,
      kind: "entrada",
      quantity: "stock" in car ? Number(car.stock) : 1,
      balanceAfter: "stock" in car ? Number(car.stock) : 1,
      note: "Entrada inicial de amostra",
    });
  }
}

async function insertMovement(input: {
  listingId: string;
  sellerId: string;
  kind: "entrada" | "saida";
  quantity: number;
  balanceAfter: number;
  note: string;
  orderId?: string | null;
}) {
  await sql(
    `insert into inventory_movements (
      id, listing_id, seller_id, order_id, kind, quantity, balance_after, note
    ) values ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      newId("inv"),
      input.listingId,
      input.sellerId,
      input.orderId ?? null,
      input.kind,
      input.quantity,
      input.balanceAfter,
      input.note,
    ],
  );
}

export async function ensureInventory(): Promise<void> {
  await ensureSeeded();
  const rows = await sql<{ count: string }>(
    "select count(*)::text as count from inventory_movements",
  );
  if (Number(rows[0]?.count ?? 0) > 0) return;

  const listings = await sql<{ id: string; seller_id: string; stock: number; title: string }>(
    "select id, seller_id, stock, title from listings",
  );
  for (const listing of listings) {
    const sold = await sql<{ count: string }>(
      `select count(*)::text as count from orders
       where listing_id = $1 and status not in ('cancelled', 'refunded')`,
      [listing.id],
    );
    const soldCount = Number(sold[0]?.count ?? 0);
    const original = listing.stock + soldCount;
    if (original > 0) {
      await insertMovement({
        listingId: listing.id,
        sellerId: listing.seller_id,
        kind: "entrada",
        quantity: original,
        balanceAfter: original,
        note: "Saldo inicial",
      });
    }
    const orders = await sql<{ id: string }>(
      `select id from orders
       where listing_id = $1 and status not in ('cancelled', 'refunded')
       order by created_at asc`,
      [listing.id],
    );
    let balance = original;
    for (const order of orders) {
      balance -= 1;
      await insertMovement({
        listingId: listing.id,
        sellerId: listing.seller_id,
        kind: "saida",
        quantity: 1,
        balanceAfter: Math.max(balance, 0),
        note: "Saída por venda",
        orderId: order.id,
      });
    }
  }
}

export async function upsertProfile(viewer: Viewer, city?: string): Promise<void> {
  const existing = await sql<{ city: string }>("select city from profiles where id = $1", [viewer.sub]);
  const nextCity = city?.trim() || existing[0]?.city || "";
  await sql(
    `insert into profiles (id, display_name, email, city)
     values ($1, $2, $3, $4)
     on conflict (id) do update set display_name = excluded.display_name, email = excluded.email, city = excluded.city`,
    [viewer.sub, viewer.name, viewer.email, nextCity],
  );
}

export async function listListings(filters: {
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
}): Promise<Listing[]> {
  await ensureInventory();
  const clauses = ["l.status = 'active'", "l.stock > 0"];
  const params: unknown[] = [];
  if (filters.sellerId) {
    params.push(filters.sellerId);
    clauses.length = 0;
    clauses.push(`l.seller_id = $${params.length}`);
  }
  if (filters.q?.trim()) {
    params.push(`%${filters.q.trim()}%`);
    clauses.push(
      `(l.title ilike $${params.length} or l.series ilike $${params.length} or l.description ilike $${params.length})`,
    );
  }
  if (filters.rarity) {
    params.push(filters.rarity);
    clauses.push(`l.rarity = $${params.length}`);
  }
  if (filters.condition) {
    params.push(filters.condition);
    clauses.push(`l.condition = $${params.length}`);
  }
  if (filters.series) {
    params.push(filters.series);
    clauses.push(`l.series = $${params.length}`);
  }
  if (typeof filters.year === "number") {
    params.push(filters.year);
    clauses.push(`l.year = $${params.length}`);
  }
  if (filters.lot) {
    params.push(filters.lot.toUpperCase());
    clauses.push(`upper(l.lot) = $${params.length}`);
  }
  const rows = await sql<Listing>(
    `select l.*, p.display_name as seller_name, p.city as seller_city
     from listings l
     left join profiles p on p.id = l.seller_id
     where ${clauses.join(" and ")}
     order by l.created_at desc
     limit 80`,
    params,
  );
  return rows.filter((listing) => {
    if (filters.city && (listing.seller_city ?? "") !== filters.city) return false;
    if (typeof filters.minCents === "number" && listing.price_cents < filters.minCents) return false;
    if (typeof filters.maxCents === "number" && listing.price_cents > filters.maxCents) return false;
    return true;
  });
}

export async function getListing(id: string): Promise<Listing | null> {
  await ensureInventory();
  const rows = await sql<Listing>(
    `select l.*, p.display_name as seller_name, p.city as seller_city
     from listings l
     left join profiles p on p.id = l.seller_id
     where l.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function createListing(
  seller: Viewer,
  input: {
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
  await upsertProfile(seller, input.city);
  const id = newId("car");
  const stock = Math.max(1, Math.min(99, Math.floor(input.stock)));
  await sql(
    `insert into listings (
      id, seller_id, title, series, year, scale, condition, rarity, silhouette,
      color, accent, description, price_cents, shipping_cents, stock, status, sample
    ) values ($1,$2,$3,$4,$5,'1:64',$6,$7,$8,$9,$10,$11,$12,$13,$14,'active', false)`,
    [
      id,
      seller.sub,
      input.title,
      input.series,
      input.year,
      input.condition,
      input.rarity,
      input.silhouette,
      input.color,
      input.accent,
      input.description,
      input.priceCents,
      input.shippingCents,
      stock,
    ],
  );
  await insertMovement({
    listingId: id,
    sellerId: seller.sub,
    kind: "entrada",
    quantity: stock,
    balanceAfter: stock,
    note: "Entrada inicial do anúncio",
  });
  const listing = await getListing(id);
  if (!listing) throw new Error("Falha ao criar anúncio.");
  return listing;
}

export async function getOrder(id: string): Promise<Order | null> {
  const rows = await sql<Order>(
    `select o.*,
            l.color as listing_color, l.accent as listing_accent, l.silhouette as listing_silhouette,
            l.rarity as listing_rarity, l.year as listing_year,
            b.display_name as buyer_name, s.display_name as seller_name
     from orders o
     left join listings l on l.id = o.listing_id
     left join profiles b on b.id = o.buyer_id
     left join profiles s on s.id = o.seller_id
     where o.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function listOrdersFor(viewerId: string, role: "buyer" | "seller"): Promise<Order[]> {
  const column = role === "buyer" ? "buyer_id" : "seller_id";
  return sql<Order>(
    `select o.*,
            l.color as listing_color, l.accent as listing_accent, l.silhouette as listing_silhouette,
            l.rarity as listing_rarity, l.year as listing_year,
            b.display_name as buyer_name, s.display_name as seller_name
     from orders o
     left join listings l on l.id = o.listing_id
     left join profiles b on b.id = o.buyer_id
     left join profiles s on s.id = o.seller_id
     where o.${column} = $1
     order by o.created_at desc
     limit 80`,
    [viewerId],
  );
}

export async function listDisputedOrders(): Promise<Order[]> {
  return sql<Order>(
    `select o.*,
            l.color as listing_color, l.accent as listing_accent, l.silhouette as listing_silhouette,
            l.rarity as listing_rarity, l.year as listing_year,
            b.display_name as buyer_name, s.display_name as seller_name
     from orders o
     left join listings l on l.id = o.listing_id
     left join profiles b on b.id = o.buyer_id
     left join profiles s on s.id = o.seller_id
     where o.status = 'disputed'
     order by o.created_at desc`,
  );
}

export async function addEvent(orderId: string, actorId: string, kind: string, message: string) {
  await sql(
    "insert into order_events (id, order_id, actor_id, kind, message) values ($1,$2,$3,$4,$5)",
    [newId("evt"), orderId, actorId, kind, message],
  );
}

export async function listEvents(orderId: string): Promise<OrderEvent[]> {
  return sql<OrderEvent>(
    "select * from order_events where order_id = $1 order by created_at asc",
    [orderId],
  );
}

export async function createOrder(buyer: Viewer, listing: Listing): Promise<Order> {
  if (listing.seller_id === buyer.sub) {
    throw new Error("Você não pode comprar o próprio anúncio.");
  }
  if (listing.status !== "active" || listing.stock < 1) {
    throw new Error("Este carro já foi vendido.");
  }
  await upsertProfile(buyer);
  const fee = platformFeeCents(listing.price_cents);
  const id = newId("ord");
  const provider = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim()
    ? "mercadopago"
    : process.env.CURSOR_APP_ID?.trim() || process.env.VERCEL
      ? "mercadopago"
      : "simulated";
  const updated = await sql<{ id: string; stock: number }>(
    `update listings
     set stock = stock - 1,
         status = case when stock - 1 <= 0 then 'sold' else status end
     where id = $1 and stock > 0 and status = 'active'
     returning id, stock`,
    [listing.id],
  );
  if (updated.length === 0) {
    throw new Error("Este carro já foi vendido.");
  }
  await sql(
    `insert into orders (
      id, listing_id, buyer_id, seller_id, title_snapshot, price_cents, shipping_cents, fee_cents,
      status, payment_provider
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,'pending_payment',$9)`,
    [
      id,
      listing.id,
      buyer.sub,
      listing.seller_id,
      listing.title,
      listing.price_cents,
      listing.shipping_cents,
      fee,
      provider,
    ],
  );
  await insertMovement({
    listingId: listing.id,
    sellerId: listing.seller_id,
    kind: "saida",
    quantity: 1,
    balanceAfter: updated[0].stock,
    note: "Saída por venda",
    orderId: id,
  });
  await addEvent(
    id,
    buyer.sub,
    "created",
    "Pedido criado. O pagamento fica retido pelo intermediador até a confirmação da entrega. Taxa da loja: 7%.",
  );
  const order = await getOrder(id);
  if (!order) throw new Error("Falha ao criar pedido.");
  return order;
}

export async function markHeld(orderId: string, actorId: string, note: string): Promise<Order | null> {
  const rows = await sql(
    `update orders
     set status = 'held', paid_at = now()
     where id = $1 and status = 'pending_payment'
     returning id`,
    [orderId],
  );
  if (rows.length === 0) return getOrder(orderId);
  await addEvent(orderId, actorId, "held", note);
  return getOrder(orderId);
}

export async function markShipped(
  order: Order,
  sellerId: string,
  trackingCode: string,
  carrier: string,
): Promise<Order | null> {
  if (order.seller_id !== sellerId) throw new Error("Só o vendedor pode enviar este pedido.");
  if (order.status !== "held") throw new Error("O pedido precisa estar pago e em custódia.");
  await sql(
    `update orders set status = 'shipped', tracking_code = $2, tracking_carrier = $3, shipped_at = now()
     where id = $1`,
    [order.id, trackingCode, carrier],
  );
  await addEvent(
    order.id,
    sellerId,
    "shipped",
    carrier
      ? `Enviado via ${carrier}${trackingCode ? ` · ${trackingCode}` : ""}.`
      : "Marcado como enviado.",
  );
  return getOrder(order.id);
}

export async function confirmReceipt(order: Order, buyerId: string): Promise<Order | null> {
  if (order.buyer_id !== buyerId) throw new Error("Só o comprador pode confirmar o recebimento.");
  const moved = await sql(
    `update orders set status = 'completed', completed_at = now()
     where id = $1 and status in ('held', 'shipped')
     returning id`,
    [order.id],
  );
  if (moved.length === 0) throw new Error("Este pedido não está aguardando confirmação.");
  const payout = order.price_cents + order.shipping_cents - order.fee_cents;
  await sql(
    `insert into wallet_entries (id, owner_id, order_id, kind, amount_cents, note)
     values ($1,$2,$3,'credit',$4,$5)`,
    [
      newId("wal"),
      order.seller_id,
      order.id,
      payout,
      `Liberação do pedido ${order.id}`,
    ],
  );
  await sql(
    `insert into wallet_entries (id, owner_id, order_id, kind, amount_cents, note)
     values ($1,$2,$3,'fee',$4,$5)`,
    [newId("wal"), "platform", order.id, order.fee_cents, `Taxa 7% Garagem Miniatura · ${order.id}`],
  );
  await addEvent(
    order.id,
    buyerId,
    "completed",
    "Comprador confirmou o recebimento. Valor liberado para o vendedor (7% da transação para a loja).",
  );
  return getOrder(order.id);
}

export async function openDispute(order: Order, buyerId: string, reason: string): Promise<Order | null> {
  if (order.buyer_id !== buyerId) throw new Error("Só o comprador pode abrir disputa.");
  const moved = await sql(
    `update orders set status = 'disputed', dispute_reason = $2
     where id = $1 and status in ('held', 'shipped')
     returning id`,
    [order.id, reason],
  );
  if (moved.length === 0) throw new Error("Este pedido não pode entrar em disputa.");
  await addEvent(order.id, buyerId, "disputed", `Disputa aberta: ${reason}`);
  return getOrder(order.id);
}

export async function resolveDispute(
  order: Order,
  actorId: string,
  decision: "release" | "refund",
  note: string,
): Promise<Order | null> {
  const moved = await sql(
    `update orders set status = $2, completed_at = now(), resolution_note = $3
     where id = $1 and status = 'disputed'
     returning id`,
    [order.id, decision === "release" ? "completed" : "refunded", note],
  );
  if (moved.length === 0) throw new Error("Este pedido não está em disputa.");
  if (decision === "release") {
    const payout = order.price_cents + order.shipping_cents - order.fee_cents;
    await sql(
      `insert into wallet_entries (id, owner_id, order_id, kind, amount_cents, note)
       values ($1,$2,$3,'credit',$4,$5)`,
      [newId("wal"), order.seller_id, order.id, payout, `Disputa resolvida a favor do vendedor · ${order.id}`],
    );
    await sql(
      `insert into wallet_entries (id, owner_id, order_id, kind, amount_cents, note)
       values ($1,$2,$3,'fee',$4,$5)`,
      [newId("wal"), "platform", order.id, order.fee_cents, `Taxa 7% Garagem Miniatura · ${order.id}`],
    );
    await addEvent(order.id, actorId, "resolved", `Pagamento liberado ao vendedor. ${note}`.trim());
  } else {
    const restocked = await sql<{ stock: number; seller_id: string }>(
      `update listings set stock = stock + 1, status = 'active' where id = $1 returning stock, seller_id`,
      [order.listing_id],
    );
    if (restocked[0]) {
      await insertMovement({
        listingId: order.listing_id,
        sellerId: restocked[0].seller_id,
        kind: "entrada",
        quantity: 1,
        balanceAfter: restocked[0].stock,
        note: "Entrada por reembolso",
        orderId: order.id,
      });
    }
    await addEvent(order.id, actorId, "resolved", `Reembolso ao comprador. ${note}`.trim());
  }
  return getOrder(order.id);
}

export async function cancelUnpaid(order: Order, actorId: string): Promise<Order | null> {
  if (order.status !== "pending_payment") throw new Error("Só pedidos não pagos podem ser cancelados.");
  if (order.buyer_id !== actorId && order.seller_id !== actorId) {
    throw new Error("Sem permissão para cancelar.");
  }
  const cancelled = await sql(
    "update orders set status = 'cancelled' where id = $1 and status = 'pending_payment' returning id",
    [order.id],
  );
  if (cancelled.length === 0) throw new Error("Só pedidos não pagos podem ser cancelados.");
  const restocked = await sql<{ stock: number; seller_id: string }>(
    `update listings set stock = stock + 1, status = 'active' where id = $1 returning stock, seller_id`,
    [order.listing_id],
  );
  if (restocked[0]) {
    await insertMovement({
      listingId: order.listing_id,
      sellerId: restocked[0].seller_id,
      kind: "entrada",
      quantity: 1,
      balanceAfter: restocked[0].stock,
      note: "Entrada por cancelamento",
      orderId: order.id,
    });
  }
  await addEvent(order.id, actorId, "cancelled", "Pedido cancelado antes do pagamento. Peça voltou ao estoque.");
  return getOrder(order.id);
}

export async function walletFor(ownerId: string) {
  const rows = await sql<{ kind: string; amount_cents: number }>(
    "select kind, amount_cents from wallet_entries where owner_id = $1",
    [ownerId],
  );
  const available = rows.reduce((sum, row) => sum + row.amount_cents, 0);
  const heldRows = await sql<{ total: string }>(
    `select coalesce(sum(price_cents + shipping_cents - fee_cents), 0)::text as total
     from orders
     where seller_id = $1 and status in ('held', 'shipped', 'disputed')`,
    [ownerId],
  );
  const entries = await sql<{
    id: string;
    order_id: string | null;
    kind: string;
    amount_cents: number;
    note: string;
    created_at: string;
  }>(
    "select id, order_id, kind, amount_cents, note, created_at from wallet_entries where owner_id = $1 order by created_at desc limit 40",
    [ownerId],
  );
  return {
    availableCents: available,
    heldCents: Number(heldRows[0]?.total ?? 0),
    entries,
  };
}

export async function addStock(
  sellerId: string,
  listingId: string,
  quantity: number,
  note: string,
  _reason?: string,
): Promise<Listing> {
  const qty = Math.floor(quantity);
  if (qty < 1 || qty > 99) throw new Error("Quantidade de entrada entre 1 e 99.");
  const updated = await sql<{ stock: number }>(
    `update listings
     set stock = stock + $3,
         status = case when status = 'sold' then 'active' else status end
     where id = $1 and seller_id = $2
     returning stock`,
    [listingId, sellerId, qty],
  );
  if (updated.length === 0) throw new Error("Anúncio não encontrado.");
  await insertMovement({
    listingId,
    sellerId,
    kind: "entrada",
    quantity: qty,
    balanceAfter: updated[0].stock,
    note: note.trim() || "Entrada de estoque",
  });
  const listing = await getListing(listingId);
  if (!listing) throw new Error("Anúncio não encontrado.");
  return listing;
}

export async function updateOffer(
  sellerId: string,
  listingId: string,
  input: { priceCents: number; stock: number; costCents?: number; location?: string },
): Promise<Listing> {
  const updated = await sql(
    `update listings
     set price_cents = $3,
         stock = $4,
         status = case when $4 > 0 then 'active' else 'sold' end
     where id = $1 and seller_id = $2`,
    [listingId, sellerId, input.priceCents, input.stock],
  );
  void updated;
  const listing = await getListing(listingId);
  if (!listing || listing.seller_id !== sellerId) throw new Error("Anúncio não encontrado.");
  return listing;
}

export async function listInventory(sellerId: string): Promise<InventoryMovement[]> {
  await ensureInventory();
  return sql<InventoryMovement>(
    `select m.*, l.title as listing_title
     from inventory_movements m
     left join listings l on l.id = m.listing_id
     where m.seller_id = $1
     order by m.created_at desc
     limit 120`,
    [sellerId],
  );
}

export async function inventorySummary(sellerId: string) {
  await ensureInventory();
  const onHand = await sql<{ total: string }>(
    `select coalesce(sum(stock), 0)::text as total from listings where seller_id = $1`,
    [sellerId],
  );
  const totals = await sql<{ kind: string; total: string }>(
    `select kind, coalesce(sum(quantity), 0)::text as total
     from inventory_movements
     where seller_id = $1
     group by kind`,
    [sellerId],
  );
  const map = Object.fromEntries(totals.map((row) => [row.kind, Number(row.total)]));
  const money = await sql<{ cost: string; sale: string; low: string }>(
    `select
       coalesce(sum(stock * coalesce(cost_cents, 0)), 0)::text as cost,
       coalesce(sum(stock * price_cents), 0)::text as sale,
       coalesce(sum(case when stock <= 1 then 1 else 0 end), 0)::text as low
     from listings where seller_id = $1`,
    [sellerId],
  );
  return {
    onHand: Number(onHand[0]?.total ?? 0),
    entradas: map.entrada ?? 0,
    saidas: map.saida ?? 0,
    costCents: Number(money[0]?.cost ?? 0),
    saleCents: Number(money[0]?.sale ?? 0),
    low: Number(money[0]?.low ?? 0),
  };
}

export async function platformRevenueCents(): Promise<number> {
  const rows = await sql<{ total: string }>(
    `select coalesce(sum(amount_cents), 0)::text as total
     from wallet_entries
     where owner_id = 'platform'`,
  );
  return Number(rows[0]?.total ?? 0);
}

export {
  checkoutCart,
  payCheckout,
  getOrdersByCode,
  listAllOrders,
  updateShipment,
  recordMovement,
  listReviews,
  addReview,
  reviewSummary,
  findAccount,
  getAccount,
  signIn,
  signUp,
  sellerMeta,
} from "./store-sample";
