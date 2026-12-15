import type { Listing } from "./catalog";

export type SellerOffer = {
  listingId: string;
  seller_id: string;
  seller_name: string;
  seller_city?: string;
  price_cents: number;
  shipping_cents: number;
  condition: string;
  stock: number;
};

export type Product = {
  id: string;
  title: string;
  series: string;
  year: number;
  lot?: string;
  scale: string;
  rarity: string;
  silhouette: string;
  color: string;
  accent: string;
  description: string;
  sample: boolean;
  price_cents: number;
  max_cents: number;
  copies: number;
  offers: SellerOffer[];
  family: string;
};

export function productIdOf(listingId: string): string {
  const split = listingId.indexOf("__");
  return split === -1 ? listingId : listingId.slice(0, split);
}

export function listingsToProducts(listings: Listing[]): Product[] {
  const map = new Map<string, Product>();
  for (const listing of listings) {
    const id = productIdOf(listing.id);
    let product = map.get(id);
    if (!product) {
      product = {
        id,
        title: listing.title,
        series: listing.series,
        year: listing.year,
        lot: listing.lot,
        scale: listing.scale,
        rarity: listing.rarity,
        silhouette: listing.silhouette,
        color: listing.color,
        accent: listing.accent,
        description: listing.description,
        sample: listing.sample,
        price_cents: listing.price_cents,
        max_cents: listing.price_cents,
        copies: 0,
        offers: [],
        family: listing.family || id,
      };
      map.set(id, product);
    }
    product.offers.push({
      listingId: listing.id,
      seller_id: listing.seller_id,
      seller_name: listing.seller_name ?? "Colecionador",
      seller_city: listing.seller_city,
      price_cents: listing.price_cents,
      shipping_cents: listing.shipping_cents,
      condition: listing.condition,
      stock: listing.stock,
    });
    product.price_cents = Math.min(product.price_cents, listing.price_cents);
    product.max_cents = Math.max(product.max_cents, listing.price_cents);
    product.copies += listing.stock;
  }
  for (const product of map.values()) {
    product.offers.sort((a, b) => a.price_cents - b.price_cents || a.seller_name.localeCompare(b.seller_name));
  }
  return [...map.values()];
}
