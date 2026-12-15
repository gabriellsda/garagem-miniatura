"use client";

import { useEffect, useState } from "react";
import type { CartLine } from "@/lib/market";

const CART_KEY = "gm_cart";
const COMPARE_KEY = "gm_compare";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("gm-cart"));
}

export function useCart() {
  const [items, setItems] = useState<CartLine[]>([]);
  const [compare, setCompare] = useState<string[]>([]);

  useEffect(() => {
    function load() {
      setItems(readJson<CartLine[]>(CART_KEY, []));
      setCompare(readJson<string[]>(COMPARE_KEY, []));
    }
    load();
    window.addEventListener("gm-cart", load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener("gm-cart", load);
      window.removeEventListener("storage", load);
    };
  }, []);

  function add(listingId: string, max: number) {
    const current = readJson<CartLine[]>(CART_KEY, []);
    const found = current.find((item) => item.listingId === listingId);
    if (found) found.qty = Math.min(max, found.qty + 1);
    else current.push({ listingId, qty: 1 });
    write(CART_KEY, current);
  }

  function setQty(listingId: string, qty: number) {
    const next = readJson<CartLine[]>(CART_KEY, [])
      .map((item) => (item.listingId === listingId ? { ...item, qty } : item))
      .filter((item) => item.qty > 0);
    write(CART_KEY, next);
  }

  function remove(listingId: string) {
    write(
      CART_KEY,
      readJson<CartLine[]>(CART_KEY, []).filter((item) => item.listingId !== listingId),
    );
  }

  function clear() {
    write(CART_KEY, []);
  }

  function toggleCompare(productId: string) {
    const current = readJson<string[]>(COMPARE_KEY, []);
    const next = current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId].slice(0, 4);
    write(COMPARE_KEY, next);
  }

  return { items, compare, add, setQty, remove, clear, toggleCompare };
}

export function CartNav() {
  const { items, compare } = useCart();
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  return (
    <>
      <a href="/comparar" className="hover:text-lemon">
        Comparar{compare.length ? ` (${compare.length})` : ""}
      </a>
      <a href="/carrinho" className="hover:text-lemon">
        Carrinho{count ? ` (${count})` : ""}
      </a>
    </>
  );
}
