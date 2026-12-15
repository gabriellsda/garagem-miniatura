import { listingsToProducts, productIdOf, type Product } from "./products";
import { SAMPLE_SELLERS } from "./seed-data";
import { useFirestore } from "./firebase-admin";
import * as firestoreStore from "./store-firestore";
import * as sampleStore from "./store-sample";
import * as sqlStore from "./store-sql";

function impl() {
  if (useFirestore()) return firestoreStore;
  if (process.env.DATABASE_URL?.trim()) return sqlStore;
  return sampleStore;
}

export const ensureSeeded: typeof sqlStore.ensureSeeded = (...args) => impl().ensureSeeded(...args);
export const ensureInventory: typeof sqlStore.ensureInventory = (...args) => impl().ensureInventory(...args);
export const upsertProfile: typeof sqlStore.upsertProfile = (...args) => impl().upsertProfile(...args);
export const listListings: typeof sampleStore.listListings = async (...args) => {
  try {
    return await impl().listListings(...args);
  } catch {
    return sampleStore.listListings(...args);
  }
};
export const getListing: typeof sqlStore.getListing = async (...args) => {
  try {
    return await impl().getListing(...args);
  } catch {
    return sampleStore.getListing(...args);
  }
};

export async function listProducts(
  filters: Parameters<typeof sampleStore.listListings>[0],
): Promise<Product[]> {
  return listingsToProducts(await listListings(filters));
}

export async function getProduct(id: string): Promise<Product | null> {
  const products = listingsToProducts(await listListings({}));
  return products.find((product) => product.id === productIdOf(id)) ?? null;
}

export async function relatedProducts(product: Product): Promise<{ versions: Product[]; others: Product[] }> {
  const products = listingsToProducts(await listListings({}));
  const versions = products.filter((row) => row.family === product.family && row.id !== product.id);
  const others = products.filter((row) => row.family !== product.family).slice(0, 4);
  return { versions, others };
}
export const createListing: typeof sqlStore.createListing = (...args) => impl().createListing(...args);
export const getOrder: typeof sqlStore.getOrder = (...args) => impl().getOrder(...args);
export const listOrdersFor: typeof sqlStore.listOrdersFor = (...args) => impl().listOrdersFor(...args);
export const listDisputedOrders: typeof sqlStore.listDisputedOrders = (...args) =>
  impl().listDisputedOrders(...args);
export const addEvent: typeof sqlStore.addEvent = (...args) => impl().addEvent(...args);
export const listEvents: typeof sqlStore.listEvents = (...args) => impl().listEvents(...args);
export const createOrder: typeof sqlStore.createOrder = (...args) => impl().createOrder(...args);
export const markHeld: typeof sqlStore.markHeld = (...args) => impl().markHeld(...args);
export const markShipped: typeof sqlStore.markShipped = (...args) => impl().markShipped(...args);
export const confirmReceipt: typeof sqlStore.confirmReceipt = (...args) => impl().confirmReceipt(...args);
export const openDispute: typeof sqlStore.openDispute = (...args) => impl().openDispute(...args);
export const resolveDispute: typeof sqlStore.resolveDispute = (...args) => impl().resolveDispute(...args);
export const cancelUnpaid: typeof sqlStore.cancelUnpaid = (...args) => impl().cancelUnpaid(...args);
export const walletFor: typeof sqlStore.walletFor = (...args) => impl().walletFor(...args);
export const addStock: typeof sampleStore.addStock = (...args) => impl().addStock(...args);
export const updateOffer: typeof sampleStore.updateOffer = (...args) => impl().updateOffer(...args);
export const checkoutCart: typeof sampleStore.checkoutCart = (...args) => impl().checkoutCart(...args);
export const payCheckout: typeof sampleStore.payCheckout = (...args) => impl().payCheckout(...args);
export const getOrdersByCode: typeof sampleStore.getOrdersByCode = (...args) => impl().getOrdersByCode(...args);
export const listAllOrders: typeof sampleStore.listAllOrders = (...args) => impl().listAllOrders(...args);
export const updateShipment: typeof sampleStore.updateShipment = (...args) => impl().updateShipment(...args);
export const recordMovement: typeof sampleStore.recordMovement = (...args) => impl().recordMovement(...args);
export const listReviews: typeof sampleStore.listReviews = (...args) => impl().listReviews(...args);
export const addReview: typeof sampleStore.addReview = (...args) => impl().addReview(...args);
export const reviewSummary: typeof sampleStore.reviewSummary = (...args) => impl().reviewSummary(...args);
export const findAccount: typeof sampleStore.findAccount = (...args) => impl().findAccount(...args);
export const getAccount: typeof sampleStore.getAccount = (...args) => impl().getAccount(...args);
export const signIn: typeof sampleStore.signIn = (...args) => impl().signIn(...args);
export const signUp: typeof sampleStore.signUp = (...args) => impl().signUp(...args);
export const sellerMeta: typeof sampleStore.sellerMeta = (...args) => impl().sellerMeta(...args);

export async function listShops() {
  const listings = await listListings({});
  const shops = new Map<
    string,
    { id: string; name: string; city: string; offers: number; stock: number }
  >();
  for (const listing of listings) {
    const known = SAMPLE_SELLERS.find((seller) => seller.id === listing.seller_id);
    const current = shops.get(listing.seller_id) ?? {
      id: listing.seller_id,
      name: known?.name ?? listing.seller_name ?? "Colecionador",
      city: known?.city ?? listing.seller_city ?? "",
      offers: 0,
      stock: 0,
    };
    current.offers += 1;
    current.stock += listing.stock;
    shops.set(listing.seller_id, current);
  }
  return [...shops.values()].sort((a, b) => a.name.localeCompare(b.name));
}
export const listInventory: typeof sqlStore.listInventory = (...args) => impl().listInventory(...args);
export const inventorySummary: typeof sqlStore.inventorySummary = (...args) =>
  impl().inventorySummary(...args);
export const platformRevenueCents: typeof sqlStore.platformRevenueCents = (...args) =>
  impl().platformRevenueCents(...args);
