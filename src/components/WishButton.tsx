"use client";

import { useSyncExternalStore } from "react";

export type WishItem = { _id: string; name: string; price: number; imageUrl?: string; storeName?: string; unit?: string };
const KEY = "greenbasket_wishlist";
const EVENT = "wishlist-change";

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener(EVENT, callback); window.removeEventListener("storage", callback); };
}

export function useWishlist() {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) || "[]", () => "[]");
  const items = JSON.parse(raw) as WishItem[];
  const toggle = ({ _id, name, price, imageUrl, storeName, unit }: WishItem) => {
    const next = items.some((i) => i._id === _id) ? items.filter((i) => i._id !== _id) : [...items, { _id, name, price, imageUrl, storeName, unit }];
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
  };
  return { items, toggle };
}

export default function WishButton({ product }: { product: WishItem }) {
  const { items, toggle } = useWishlist();
  const saved = items.some((i) => i._id === product._id);
  return <button type="button" className="wish" aria-pressed={saved} aria-label={`Save ${product.name} to wishlist`} onClick={() => toggle(product)}>{saved ? "♥" : "♡"}</button>;
}