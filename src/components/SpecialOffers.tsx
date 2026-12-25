"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Offer = { _id: string; name: string; price: number; originalPrice: number; imageUrl?: string };

export default function SpecialOffers() {
  const [items, setItems] = useState<Offer[]>([]);
  useEffect(() => {
    api<{ items: Offer[] }>("/api/products?discounted=true&limit=4").then((d) => setItems(d.items)).catch(() => setItems([]));
  }, []);

  if (!items.length) return null;
  return (
    <section className="page-shell">
      <h2>Special Offers</h2>
      <div className="product-grid">
        {items.map((p) => (
          <article className="product-card" key={p._id}>
            <div className="product-image"><Image src={p.imageUrl || "/next.svg"} alt={p.name} fill sizes="25vw" /></div>
            <div className="product-info">
              <h3>{p.name}</h3>
              <div className="price"><strong>${p.price.toFixed(2)}</strong><del>${p.originalPrice.toFixed(2)}</del></div>
              <p>Save {Math.round((1 - p.price / p.originalPrice) * 100)}%</p>
              <Link href={`/products/${p._id}`} className="primary-button">Shop Now</Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}