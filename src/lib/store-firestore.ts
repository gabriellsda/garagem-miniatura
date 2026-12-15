import type { DocumentData, Query } from "firebase-admin/firestore";
import type { InventoryMovement, Listing, Order, OrderEvent } from "./catalog";
import { firestore } from "./firebase-admin";
import { newId } from "./ids";
import { platformFeeCents } from "./money";
import { MARKETPLACE_MARKER_LISTING_ID, SAMPLE_LISTINGS, SAMPLE_SELLERS } from "./seed-data";
import type { Viewer } from "./viewer";

function nowIso() {
  return new Date().toISOString();
}

function listingFrom(id: string, data: DocumentData, extra?: Partial<Listing>): Listing {
  return {
    id,
    seller_id: String(data.seller_id ?? ""),
    title: String(data.title ?? ""),
    series: String(data.series ?? ""),
    year: Number(data.year ?? 0),
    lot: String(data.lot ?? "") || undefined,
    scale: String(data.scale ?? "1:64"),
    condition: String(data.condition ?? ""),
    rarity: String(data.rarity ?? ""),
    silhouette: String(data.silhouette ?? "coupe"),
    color: String(data.color ?? "#d01212"),
    accent: String(data.accent ?? "#f5c400"),
    description: String(data.description ?? ""),
    price_cents: Number(data.price_cents ?? 0),
    shipping_cents: Number(data.shipping_cents ?? 0),
    stock: Number(data.stock ?? 0),
    status: String(data.status ?? "active"),
    sample: Boolean(data.sample),
    created_at: String(data.created_at ?? nowIso()),
    cost_cents: Number(data.cost_cents ?? 0),
    location: String(data.location ?? ""),
    family: String(data.family ?? id),
    ...extra,
  };
}

function orderFrom(id: string, data: DocumentData, extra?: Partial<Order>): Order {
  return {
    id,
    listing_id: String(data.listing_id ?? ""),
    buyer_id: String(data.buyer_id ?? ""),
    seller_id: String(data.seller_id ?? ""),
    title_snapshot: String(data.title_snapshot ?? ""),
    price_cents: Number(data.price_cents ?? 0),
    shipping_cents: Number(data.shipping_cents ?? 0),
    fee_cents: Number(data.fee_cents ?? 0),
    status: String(data.status ?? ""),
    tracking_code: data.tracking_code ? String(data.tracking_code) : null,
    tracking_carrier: data.tracking_carrier ? String(data.tracking_carrier) : null,
    dispute_reason: data.dispute_reason ? String(data.dispute_reason) : null,
    resolution_note: data.resolution_note ? String(data.resolution_note) : null,
    payment_provider: String(data.payment_provider ?? "simulated"),
    payment_ref: data.payment_ref ? String(data.payment_ref) : null,
    paid_at: data.paid_at ? String(data.paid_at) : null,
    shipped_at: data.shipped_at ? String(data.shipped_at) : null,
    completed_at: data.completed_at ? String(data.completed_at) : null,
    created_at: String(data.created_at ?? nowIso()),
    ...extra,
  };
}

async function profileName(id: string): Promise<{ name?: string; city?: string }> {
  const snap = await firestore().collection("profiles").doc(id).get();
  const data = snap.data();
  if (!data) return {};
  return { name: String(data.display_name ?? ""), city: String(data.city ?? "") };
}

async function decorateListing(listing: Listing): Promise<Listing> {
  const seller = await profileName(listing.seller_id);
  return { ...listing, seller_name: seller.name, seller_city: seller.city };
}

async function decorateOrder(order: Order): Promise<Order> {
  const [listingSnap, buyer, seller] = await Promise.all([
    firestore().collection("listings").doc(order.listing_id).get(),
    profileName(order.buyer_id),
    profileName(order.seller_id),
  ]);
  const listing = listingSnap.data() ?? {};
  return {
    ...order,
    listing_color: listing.color ? String(listing.color) : undefined,
    listing_accent: listing.accent ? String(listing.accent) : undefined,
    listing_silhouette: listing.silhouette ? String(listing.silhouette) : undefined,
    listing_rarity: listing.rarity ? String(listing.rarity) : undefined,
    listing_year: listing.year != null ? Number(listing.year) : undefined,
    buyer_name: buyer.name,
    seller_name: seller.name,
  };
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
  const id = newId("inv");
  await firestore()
    .collection("inventory_movements")
    .doc(id)
    .set({
      listing_id: input.listingId,
      seller_id: input.sellerId,
      order_id: input.orderId ?? null,
      kind: input.kind,
      quantity: input.quantity,
      balance_after: input.balanceAfter,
      note: input.note,
      created_at: nowIso(),
    });
}

export async function ensureSeeded(): Promise<void> {
  const marker = await firestore().collection("listings").doc(MARKETPLACE_MARKER_LISTING_ID).get();
  if (marker.exists) return;
  const stale = await firestore().collection("listings").where("sample", "==", true).get();
  for (const doc of stale.docs) {
    await doc.ref.delete();
  }
  const batch = firestore().batch();
  for (const seller of SAMPLE_SELLERS) {
    batch.set(firestore().collection("profiles").doc(seller.id), {
      display_name: seller.name,
      email: seller.email,
      city: seller.city,
      created_at: nowIso(),
    });
  }
  await batch.commit();
  for (const car of SAMPLE_LISTINGS) {
    await firestore()
      .collection("listings")
      .doc(car.id)
      .set({
        seller_id: car.sellerId,
        title: car.title,
        series: car.series,
        year: car.year,
        lot: "lot" in car && typeof car.lot === "string" ? car.lot : "",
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
        created_at: nowIso(),
      });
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

export async function ensureInventory(): Promise<void> {
  await ensureSeeded();
  const existing = await firestore().collection("inventory_movements").limit(1).get();
  if (!existing.empty) return;
  const listings = await firestore().collection("listings").get();
  for (const doc of listings.docs) {
    const listing = listingFrom(doc.id, doc.data());
    const orders = await firestore()
      .collection("orders")
      .where("listing_id", "==", listing.id)
      .get();
    const live = orders.docs.filter((row) => {
      const status = String(row.data().status ?? "");
      return status !== "cancelled" && status !== "refunded";
    });
    const original = listing.stock + live.length;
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
    let balance = original;
    for (const row of live.sort((a, b) => String(a.data().created_at).localeCompare(String(b.data().created_at)))) {
      balance -= 1;
      await insertMovement({
        listingId: listing.id,
        sellerId: listing.seller_id,
        kind: "saida",
        quantity: 1,
        balanceAfter: Math.max(balance, 0),
        note: "Saída por venda",
        orderId: row.id,
      });
    }
  }
}

export async function upsertProfile(viewer: Viewer, city?: string): Promise<void> {
  const ref = firestore().collection("profiles").doc(viewer.sub);
  const snap = await ref.get();
  const nextCity = city?.trim() || String(snap.data()?.city ?? "");
  await ref.set(
    {
      display_name: viewer.name,
      email: viewer.email,
      city: nextCity,
      created_at: String(snap.data()?.created_at ?? nowIso()),
    },
    { merge: true },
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
  let query: Query = firestore().collection("listings");
  if (filters.sellerId) {
    query = query.where("seller_id", "==", filters.sellerId);
  } else {
    query = query.where("status", "==", "active");
  }
  const snap = await query.orderBy("created_at", "desc").limit(120).get();
  let rows = snap.docs.map((doc) => listingFrom(doc.id, doc.data()));
  if (!filters.sellerId) rows = rows.filter((row) => row.stock > 0);
  if (filters.q?.trim()) {
    const q = filters.q.trim().toLowerCase();
    rows = rows.filter(
      (row) =>
        row.title.toLowerCase().includes(q) ||
        row.series.toLowerCase().includes(q) ||
        row.description.toLowerCase().includes(q),
    );
  }
  if (filters.rarity) rows = rows.filter((row) => row.rarity === filters.rarity);
  if (filters.condition) rows = rows.filter((row) => row.condition === filters.condition);
  if (filters.series) rows = rows.filter((row) => row.series === filters.series);
  if (typeof filters.year === "number") rows = rows.filter((row) => row.year === filters.year);
  if (filters.lot) {
    const lot = filters.lot.toUpperCase();
    rows = rows.filter((row) => String(row.lot ?? "").toUpperCase() === lot);
  }
  if (filters.city) rows = rows.filter((row) => (row.seller_city ?? "") === filters.city);
  if (typeof filters.minCents === "number") rows = rows.filter((row) => row.price_cents >= filters.minCents!);
  if (typeof filters.maxCents === "number") rows = rows.filter((row) => row.price_cents <= filters.maxCents!);
  const decorated = await Promise.all(rows.slice(0, 80).map(decorateListing));
  return decorated;
}

export async function getListing(id: string): Promise<Listing | null> {
  await ensureInventory();
  const snap = await firestore().collection("listings").doc(id).get();
  if (!snap.exists || !snap.data()) return null;
  return decorateListing(listingFrom(snap.id, snap.data()!));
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
  await firestore()
    .collection("listings")
    .doc(id)
    .set({
      seller_id: seller.sub,
      title: input.title,
      series: input.series,
      year: input.year,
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
    });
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
  const snap = await firestore().collection("orders").doc(id).get();
  if (!snap.exists || !snap.data()) return null;
  return decorateOrder(orderFrom(snap.id, snap.data()!));
}

export async function listOrdersFor(viewerId: string, role: "buyer" | "seller"): Promise<Order[]> {
  const field = role === "buyer" ? "buyer_id" : "seller_id";
  const snap = await firestore()
    .collection("orders")
    .where(field, "==", viewerId)
    .orderBy("created_at", "desc")
    .limit(80)
    .get();
  return Promise.all(snap.docs.map((doc) => decorateOrder(orderFrom(doc.id, doc.data()))));
}

export async function listDisputedOrders(): Promise<Order[]> {
  const snap = await firestore().collection("orders").where("status", "==", "disputed").get();
  const rows = snap.docs.map((doc) => orderFrom(doc.id, doc.data()));
  rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
  return Promise.all(rows.map(decorateOrder));
}

export async function addEvent(orderId: string, actorId: string, kind: string, message: string) {
  const id = newId("evt");
  await firestore()
    .collection("order_events")
    .doc(id)
    .set({
      order_id: orderId,
      actor_id: actorId,
      kind,
      message,
      created_at: nowIso(),
    });
}

export async function listEvents(orderId: string): Promise<OrderEvent[]> {
  const snap = await firestore().collection("order_events").where("order_id", "==", orderId).get();
  return snap.docs
    .map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        order_id: String(data.order_id ?? ""),
        actor_id: String(data.actor_id ?? ""),
        kind: String(data.kind ?? ""),
        message: String(data.message ?? ""),
        created_at: String(data.created_at ?? nowIso()),
      };
    })
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export async function createOrder(buyer: Viewer, listing: Listing): Promise<Order> {
  if (listing.seller_id === buyer.sub) throw new Error("Você não pode comprar o próprio anúncio.");
  await upsertProfile(buyer);
  const fee = platformFeeCents(listing.price_cents);
  const id = newId("ord");
  const provider = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim()
    ? "mercadopago"
    : process.env.CURSOR_APP_ID?.trim() || process.env.VERCEL
      ? "mercadopago"
      : "simulated";
  const listingRef = firestore().collection("listings").doc(listing.id);
  const newStock = await firestore().runTransaction(async (tx) => {
    const snap = await tx.get(listingRef);
    const data = snap.data();
    if (!data || data.status !== "active" || Number(data.stock) < 1) {
      throw new Error("Este carro já foi vendido.");
    }
    const stock = Number(data.stock) - 1;
    tx.update(listingRef, { stock, status: stock <= 0 ? "sold" : "active" });
    return stock;
  });
  await firestore()
    .collection("orders")
    .doc(id)
    .set({
      listing_id: listing.id,
      buyer_id: buyer.sub,
      seller_id: listing.seller_id,
      title_snapshot: listing.title,
      price_cents: listing.price_cents,
      shipping_cents: listing.shipping_cents,
      fee_cents: fee,
      status: "pending_payment",
      tracking_code: null,
      tracking_carrier: null,
      dispute_reason: null,
      resolution_note: null,
      payment_provider: provider,
      payment_ref: null,
      paid_at: null,
      shipped_at: null,
      completed_at: null,
      created_at: nowIso(),
    });
  await insertMovement({
    listingId: listing.id,
    sellerId: listing.seller_id,
    kind: "saida",
    quantity: 1,
    balanceAfter: newStock,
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
  const ref = firestore().collection("orders").doc(orderId);
  const changed = await firestore().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists || snap.data()?.status !== "pending_payment") return false;
    tx.update(ref, { status: "held", paid_at: nowIso() });
    return true;
  });
  if (changed) await addEvent(orderId, actorId, "held", note);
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
  await firestore()
    .collection("orders")
    .doc(order.id)
    .update({
      status: "shipped",
      tracking_code: trackingCode,
      tracking_carrier: carrier,
      shipped_at: nowIso(),
    });
  await addEvent(
    order.id,
    sellerId,
    "shipped",
    carrier ? `Enviado via ${carrier}${trackingCode ? ` · ${trackingCode}` : ""}.` : "Marcado como enviado.",
  );
  return getOrder(order.id);
}

async function creditWallet(order: Order, note: string) {
  const payout = order.price_cents + order.shipping_cents - order.fee_cents;
  await firestore()
    .collection("wallet_entries")
    .doc(newId("wal"))
    .set({
      owner_id: order.seller_id,
      order_id: order.id,
      kind: "credit",
      amount_cents: payout,
      note,
      created_at: nowIso(),
    });
  await firestore()
    .collection("wallet_entries")
    .doc(newId("wal"))
    .set({
      owner_id: "platform",
      order_id: order.id,
      kind: "fee",
      amount_cents: order.fee_cents,
      note: `Taxa 7% Garagem Miniatura · ${order.id}`,
      created_at: nowIso(),
    });
}

export async function confirmReceipt(order: Order, buyerId: string): Promise<Order | null> {
  if (order.buyer_id !== buyerId) throw new Error("Só o comprador pode confirmar o recebimento.");
  const ref = firestore().collection("orders").doc(order.id);
  const moved = await firestore().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const status = String(snap.data()?.status ?? "");
    if (status !== "held" && status !== "shipped") return false;
    tx.update(ref, { status: "completed", completed_at: nowIso() });
    return true;
  });
  if (!moved) throw new Error("Este pedido não está aguardando confirmação.");
  await creditWallet(order, `Liberação do pedido ${order.id}`);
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
  const ref = firestore().collection("orders").doc(order.id);
  const moved = await firestore().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const status = String(snap.data()?.status ?? "");
    if (status !== "held" && status !== "shipped") return false;
    tx.update(ref, { status: "disputed", dispute_reason: reason });
    return true;
  });
  if (!moved) throw new Error("Este pedido não pode entrar em disputa.");
  await addEvent(order.id, buyerId, "disputed", `Disputa aberta: ${reason}`);
  return getOrder(order.id);
}

export async function resolveDispute(
  order: Order,
  actorId: string,
  decision: "release" | "refund",
  note: string,
): Promise<Order | null> {
  const ref = firestore().collection("orders").doc(order.id);
  const nextStatus = decision === "release" ? "completed" : "refunded";
  const moved = await firestore().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (snap.data()?.status !== "disputed") return false;
    tx.update(ref, { status: nextStatus, completed_at: nowIso(), resolution_note: note });
    return true;
  });
  if (!moved) throw new Error("Este pedido não está em disputa.");
  if (decision === "release") {
    await creditWallet(order, `Disputa resolvida a favor do vendedor · ${order.id}`);
    await addEvent(order.id, actorId, "resolved", `Pagamento liberado ao vendedor. ${note}`.trim());
  } else {
    const listingRef = firestore().collection("listings").doc(order.listing_id);
    const stock = await firestore().runTransaction(async (tx) => {
      const snap = await tx.get(listingRef);
      const next = Number(snap.data()?.stock ?? 0) + 1;
      tx.update(listingRef, { stock: next, status: "active" });
      return next;
    });
    await insertMovement({
      listingId: order.listing_id,
      sellerId: order.seller_id,
      kind: "entrada",
      quantity: 1,
      balanceAfter: stock,
      note: "Entrada por reembolso",
      orderId: order.id,
    });
    await addEvent(order.id, actorId, "resolved", `Reembolso ao comprador. ${note}`.trim());
  }
  return getOrder(order.id);
}

export async function cancelUnpaid(order: Order, actorId: string): Promise<Order | null> {
  if (order.buyer_id !== actorId && order.seller_id !== actorId) {
    throw new Error("Sem permissão para cancelar.");
  }
  const ref = firestore().collection("orders").doc(order.id);
  const moved = await firestore().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (snap.data()?.status !== "pending_payment") return false;
    tx.update(ref, { status: "cancelled" });
    return true;
  });
  if (!moved) throw new Error("Só pedidos não pagos podem ser cancelados.");
  const listingRef = firestore().collection("listings").doc(order.listing_id);
  const stock = await firestore().runTransaction(async (tx) => {
    const snap = await tx.get(listingRef);
    const next = Number(snap.data()?.stock ?? 0) + 1;
    tx.update(listingRef, { stock: next, status: "active" });
    return next;
  });
  await insertMovement({
    listingId: order.listing_id,
    sellerId: order.seller_id,
    kind: "entrada",
    quantity: 1,
    balanceAfter: stock,
    note: "Entrada por cancelamento",
    orderId: order.id,
  });
  await addEvent(order.id, actorId, "cancelled", "Pedido cancelado antes do pagamento. Peça voltou ao estoque.");
  return getOrder(order.id);
}

export async function walletFor(ownerId: string) {
  const snap = await firestore().collection("wallet_entries").where("owner_id", "==", ownerId).get();
  const entries = snap.docs
    .map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        order_id: data.order_id ? String(data.order_id) : null,
        kind: String(data.kind ?? ""),
        amount_cents: Number(data.amount_cents ?? 0),
        note: String(data.note ?? ""),
        created_at: String(data.created_at ?? nowIso()),
      };
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const availableCents = entries.reduce((sum, row) => sum + row.amount_cents, 0);
  const held = await firestore()
    .collection("orders")
    .where("seller_id", "==", ownerId)
    .where("status", "in", ["held", "shipped", "disputed"])
    .get();
  const heldCents = held.docs.reduce((sum, doc) => {
    const data = doc.data();
    return sum + Number(data.price_cents ?? 0) + Number(data.shipping_cents ?? 0) - Number(data.fee_cents ?? 0);
  }, 0);
  return { availableCents, heldCents, entries: entries.slice(0, 40) };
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
  const listingRef = firestore().collection("listings").doc(listingId);
  const stock = await firestore().runTransaction(async (tx) => {
    const snap = await tx.get(listingRef);
    const data = snap.data();
    if (!data || data.seller_id !== sellerId) throw new Error("Anúncio não encontrado.");
    const next = Number(data.stock ?? 0) + qty;
    tx.update(listingRef, {
      stock: next,
      status: data.status === "sold" ? "active" : data.status,
    });
    return next;
  });
  await insertMovement({
    listingId,
    sellerId,
    kind: "entrada",
    quantity: qty,
    balanceAfter: stock,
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
  const listingRef = firestore().collection("listings").doc(listingId);
  await firestore().runTransaction(async (tx) => {
    const snap = await tx.get(listingRef);
    const data = snap.data();
    if (!data || data.seller_id !== sellerId) throw new Error("Anúncio não encontrado.");
    tx.update(listingRef, {
      price_cents: input.priceCents,
      stock: input.stock,
      status: input.stock > 0 ? "active" : "sold",
    });
  });
  const listing = await getListing(listingId);
  if (!listing) throw new Error("Anúncio não encontrado.");
  return listing;
}

export async function listInventory(sellerId: string): Promise<InventoryMovement[]> {
  await ensureInventory();
  const snap = await firestore()
    .collection("inventory_movements")
    .where("seller_id", "==", sellerId)
    .orderBy("created_at", "desc")
    .limit(120)
    .get();
  const rows = await Promise.all(
    snap.docs.map(async (doc) => {
      const data = doc.data();
      const listing = await firestore().collection("listings").doc(String(data.listing_id)).get();
      return {
        id: doc.id,
        listing_id: String(data.listing_id ?? ""),
        seller_id: String(data.seller_id ?? ""),
        order_id: data.order_id ? String(data.order_id) : null,
        kind: (data.kind === "saida" ? "saida" : "entrada") as "entrada" | "saida",
        quantity: Number(data.quantity ?? 0),
        balance_after: Number(data.balance_after ?? 0),
        note: String(data.note ?? ""),
        created_at: String(data.created_at ?? nowIso()),
        listing_title: listing.data()?.title ? String(listing.data()?.title) : undefined,
      };
    }),
  );
  return rows;
}

export async function inventorySummary(sellerId: string) {
  await ensureInventory();
  const listings = await firestore().collection("listings").where("seller_id", "==", sellerId).get();
  const onHand = listings.docs.reduce((sum, doc) => sum + Number(doc.data().stock ?? 0), 0);
  const moves = await firestore().collection("inventory_movements").where("seller_id", "==", sellerId).get();
  let entradas = 0;
  let saidas = 0;
  for (const doc of moves.docs) {
    const qty = Number(doc.data().quantity ?? 0);
    if (doc.data().kind === "saida") saidas += qty;
    else entradas += qty;
  }
  let costCents = 0;
  let saleCents = 0;
  let low = 0;
  for (const doc of listings.docs) {
    const stock = Number(doc.data().stock ?? 0);
    costCents += stock * Number(doc.data().cost_cents ?? 0);
    saleCents += stock * Number(doc.data().price_cents ?? 0);
    if (stock <= 1) low += 1;
  }
  return { onHand, entradas, saidas, costCents, saleCents, low };
}

export async function platformRevenueCents(): Promise<number> {
  const snap = await firestore().collection("wallet_entries").where("owner_id", "==", "platform").get();
  return snap.docs.reduce((sum, doc) => sum + Number(doc.data().amount_cents ?? 0), 0);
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
