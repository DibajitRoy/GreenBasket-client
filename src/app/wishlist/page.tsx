"use client";

import Image from "next/image";
import Link from "next/link";
import WishButton, { useWishlist } from "@/components/WishButton";
import { useApp } from "@/components/AppProvider";

export default function WishlistPage() {
  const { items } = useWishlist();
  const { addToCart, notify, user } = useApp();
  return (
    <div className="page-shell">
      <h1>My wishlist</h1>
      {!items.length && <div className="empty-state"><h2>Nothing saved yet</h2><Link href="/shop" className="primary-button">Browse products</Link></div>}
      <div className="product-grid">
        {items.map((p) => (
          <article className="product-card" key={p._id}>
            <WishButton product={p} />
            <Link href={`/products/${p._id}`} className="product-image"><Image src={p.imageUrl || "/next.svg"} alt={p.name} fill sizes="25vw" /></Link>
            <div className="product-info">
              <h3>{p.name}</h3>
              <div className="price"><strong>${p.price.toFixed(2)}</strong></div>
              <button type="button" className="primary-button" onClick={() => user ? addToCart({ productId: p._id, name: p.name, price: p.price, image: p.imageUrl, storeName: p.storeName, unit: p.unit }) : notify("Please login first.", "error")}>Add to Cart</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}