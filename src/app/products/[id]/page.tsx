"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { notFound, useParams, useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { api } from "@/lib/api";

type Product = {
  _id: string;
  name: string;
  category: string;
  description?: string;
  unit?: string;
  price: number;
  originalPrice?: number;
  storeName?: string;
  imageUrl?: string;
  image?: string;
  stock?: number;
};

export default function ProductPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { user, addToCart } = useApp();
  const [product, setProduct] = useState<Product | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    api<Product>(`/api/products/${id}`)
      .then(setProduct)
      .catch(() => setMissing(true));
  }, [id]);

  if (missing) notFound();
  if (!product) return <div className="page-shell"><div className="empty-state"><h2>Loading product…</h2></div></div>;

  const add = () => {
    if (!user) {
      router.push(`/login?redirect=/products/${id}`);
      return;
    }
    addToCart({
      productId: id,
      name: product.name,
      price: product.price,
      image: product.imageUrl || product.image,
      storeName: product.storeName,
      unit: product.unit,
    });
  };

  return (
    <div className="page-shell">
      <Link href="/shop" className="auth-switch">← Back to shop</Link>
      <div className="cart-layout" style={{ marginTop: 24 }}>
        <div style={{ position: "relative", height: 520, borderRadius: 22, overflow: "hidden", background: "#edf1e8" }}>
          <Image src={product.imageUrl || product.image || "/next.svg"} alt={product.name} fill sizes="60vw" style={{ objectFit: "cover" }} />
        </div>
        <div className="cart-summary" style={{ padding: 32 }}>
          <p className="eyebrow">{product.category}</p>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 42, marginTop: 0 }}>{product.name}</h1>
          <p style={{ color: "#7a887f", lineHeight: 1.7 }}>{product.description || `Freshly selected from ${product.storeName || "GreenBasket Store"}. Available in ${product.unit || "unit"} packs.`}</p>
          <p>{product.storeName || "GreenBasket Store"}</p>
          <div className="price" style={{ margin: "24px 0" }}><strong style={{ fontSize: 28 }}>${product.price.toFixed(2)}</strong>{product.originalPrice && product.originalPrice > product.price && <del>${product.originalPrice.toFixed(2)}</del>}</div>
          <p><strong>{product.stock ? `${product.stock} in stock` : "Out of stock"}</strong></p>
          <button className="primary-button" type="button" disabled={!product.stock} onClick={add} style={{ width: "100%", justifyContent: "center", border: 0 }}>{product.stock ? "Add to cart" : "Unavailable"}</button>
        </div>
      </div>
    </div>
  );
}
