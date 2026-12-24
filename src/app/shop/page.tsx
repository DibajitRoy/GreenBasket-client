"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useApp } from "@/components/AppProvider";

type ServerProduct = {
  _id: string;
  name: string;
  category: string;
  unit?: string;
  price: number;
  originalPrice?: number;
  storeName?: string;
  imageUrl?: string;
  image?: string;
  stock?: number;
};

export default function ShopPage() {
  const router = useRouter();
  const { addToCart, user } = useApp();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [serverProducts, setServerProducts] = useState<ServerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  useEffect(() => {
    const params = new URLSearchParams({ page: String(page), limit: "8" });
    if (query.trim()) params.set("search", query.trim());
    if (category !== "All") params.set("category", category);
    api<{ items: ServerProduct[]; pages: number }>(`/api/products?${params.toString()}`)
      .then((data) => { setServerProducts(data.items); setPages(data.pages || 1); })
      .catch(() => setServerProducts([]))
      .finally(() => setLoading(false));
  }, [page, query, category]);

  return (
    <div className="page-shell">
      <div className="page-heading">
        <div><p className="eyebrow">Fresh market</p><h1>Shop groceries</h1></div>
      </div>
      <div className="shop-toolbar">
        <input className="search-field" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products or stores" aria-label="Search products" />
        <select className="filter-select" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category">
          {["All", "Vegetables", "Fruit", "Dairy & Eggs", "Beverages", "Snacks", "Bakery", "Household", "Others"].map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      {loading ? <div className="empty-state"><h2>Loading products…</h2></div> : serverProducts.length ? (
        <div className="product-grid">
          {serverProducts.map((product) => (
            <article className="product-card" key={product._id}>
              <Link href={`/products/${product._id}`} className="product-image">
                {product.originalPrice && product.originalPrice > product.price && <span className="discount-tag">Sale</span>}
                <Image src={product.imageUrl || product.image || "/next.svg"} alt={product.name} fill sizes="(max-width: 700px) 50vw, 25vw" />
              </Link>
              <div className="product-info">
                <p className="product-store">{product.storeName || "GreenBasket Store"}</p>
                <h3><Link href={`/products/${product._id}`}>{product.name}</Link></h3>
                <p className="product-meta">{product.category} · {product.unit || "unit"}</p>
                <div className="product-bottom">
                  <div className="price"><strong>${product.price.toFixed(2)}</strong>{product.originalPrice && <del>${product.originalPrice.toFixed(2)}</del>}</div>
                  <button type="button" disabled={!product.stock} aria-label={`Add ${product.name} to cart`} onClick={() => {
                    if (!user) { router.push(`/login?redirect=/products/${product._id}`); return; }
                    addToCart({ productId: product._id, name: product.name, price: product.price, image: product.imageUrl || product.image, storeName: product.storeName, unit: product.unit });
                  }}>{product.stock ? "+" : "—"}</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state"><h2>No products found</h2><p>Try another search or category.</p></div>
      )}
      <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 28 }}>
        <button type="button" disabled={page <= 1} onClick={() => { setLoading(true); setPage((value) => value - 1); }}>Previous</button>
        <strong>Page {page} of {pages}</strong>
        <button type="button" disabled={page >= pages} onClick={() => { setLoading(true); setPage((value) => value + 1); }}>Next</button>
      </div>
    </div>
  );
}
