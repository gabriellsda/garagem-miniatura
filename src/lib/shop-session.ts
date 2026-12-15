import { cookies } from "next/headers";
import { SAMPLE_SELLERS } from "./seed-data";
import type { Viewer } from "./viewer";

export const SHOP_COOKIE = "gm_shop";

export type Shop = (typeof SAMPLE_SELLERS)[number];

export function shopById(id: string): Shop | null {
  return SAMPLE_SELLERS.find((seller) => seller.id === id) ?? null;
}

export function shopFromViewer(viewer: Viewer | null): Shop | null {
  if (!viewer) return null;
  return shopById(viewer.sub);
}

export function shopFromCookie(): Shop | null {
  const value = cookies().get(SHOP_COOKIE)?.value ?? "";
  return shopById(value);
}

export function activeShop(viewer: Viewer | null): Shop | null {
  return shopFromViewer(viewer) ?? shopFromCookie();
}
