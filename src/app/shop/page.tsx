"use client";
import WishButton from "@/components/WishButton";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useApp } from "@/components/AppProvider";

type Product = { _id: string; name: string; category: string; unit?: string; price: number; originalPrice?: number; storeName?: string; imageUrl?: string; stock?: number };
const categories = ["All", "Vegetables", "Fruit", "Dairy & Eggs", "Beverages", "Snacks", "Bakery", "Household", "Others"];

export default function ShopPage() {
  const router = useRouter();
  const { user, addToCart } = useApp();
  const [filters, setFilters] = useState({ search: "", category: "All", minPrice: "", maxPrice: "", sort: "newest", inStock: "false" });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    const params = new URLSearchParams({ ...filters, page: String(page), limit: "8" });
    api<{ items: Product[]; pages: number }>(`/api/products?${params}`)
      .then((data) => { if (!ignore) { setItems(data.items); setPages(data.pages || 1); setError(""); } })
      .catch(() => { if (!ignore) { setItems([]); setError("Products could not be loaded."); } })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [filters, page]);

  const change = (key: keyof typeof filters, value: string) => { setFilters((f) => ({ ...f, [key]: value })); setPage(1); };
     // Apply the category sent from the home page, e.g. /shop?category=Fruit
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const category = new URLSearchParams(window.location.search).get("category");
      if (category) change("category", category);
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="page-shell">
      <div className="page-heading"><div><p className="eyebrow">Fresh market</p><h1>Shop groceries</h1></div></div>
      <div className="shop-toolbar" style={{ flexWrap: "wrap" }}>
        <input className="search-field" placeholder="Search products or stores" aria-label="Search" value={filters.search} onChange={(e) => change("search", e.target.value)} />
        <select className="filter-select" aria-label="Category" value={filters.category} onChange={(e) => change("category", e.target.value)}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input className="filter-select" type="number" min="0" placeholder="Min price" aria-label="Min price" value={filters.minPrice} onChange={(e) => change("minPrice", e.target.value)} />
        <input className="filter-select" type="number" min="0" placeholder="Max price" aria-label="Max price" value={filters.maxPrice} onChange={(e) => change("maxPrice", e.target.value)} />
        <select className="filter-select" aria-label="Sort" value={filters.sort} onChange={(e) => change("sort", e.target.value)}>
          <option value="newest">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option>
        </select>
        <label><input type="checkbox" checked={filters.inStock === "true"} onChange={(e) => change("inStock", String(e.target.checked))} /> In stock only</label>
      </div>
      

      {loading ? (
        <div className="product-grid">{[1, 2, 3, 4].map((n) => <div key={n} className="skeleton skeleton-card" />)}</div>
      ) : items.length ? (
        <div className="product-grid">
          {items.map((p) => {
            const off = p.originalPrice && p.originalPrice > p.price ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
            return (
              <article className="product-card" key={p._id}>
                <WishButton product={p} />
                <Link href={`/products/${p._id}`} className="product-image">
                  {off > 0 && <span className="discount-tag">-{off}%</span>}
                  <Image src={p.imageUrl || "/next.svg"} alt={p.name} fill sizes="(max-width: 700px) 50vw, 25vw" />
                </Link>
                <div className="product-info">
                  <p className="product-store">{p.storeName}</p>
                  <h3>{p.name}</h3>
                  <p className="product-meta">{p.category} · {p.unit || "unit"} · {p.stock ? "In stock" : "Out of stock"}</p>
                  <div className="product-bottom">
                    <div className="price"><strong>${p.price.toFixed(2)}</strong>{off > 0 && <del>${p.originalPrice!.toFixed(2)}</del>}</div>
                    <button type="button" disabled={!p.stock} aria-label={`Add ${p.name} to cart`} onClick={() => {
                      if (!user) { router.push(`/login?redirect=/products/${p._id}`); return; }
                      addToCart({ productId: p._id, name: p.name, price: p.price, image: p.imageUrl, storeName: p.storeName, unit: p.unit });
                    }}>+</button>
                  </div>
                  <Link href={`/products/${p._id}`} className="primary-button">View Details</Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state"><h2>{error || "No products found"}</h2></div>
      )}

      <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 28 }}>
        <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <strong>Page {page} of {pages}</strong>
        <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}