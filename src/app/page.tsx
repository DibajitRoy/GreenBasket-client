"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Leaf, Lock, Tag, Truck } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import WishButton from "@/components/WishButton";
import HeroBanner from "@/components/HeroBanner";
import SpecialOffers from "@/components/SpecialOffers";
import { api } from "@/lib/api";

type Product = { _id: string; name: string; category: string; unit?: string; price: number; originalPrice?: number; storeName?: string; imageUrl?: string; stock?: number };

const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=500&q=80`;
const categories = [
  ["Vegetables", "photo-1540420773420-3366772f4999"], ["Fruit", "photo-1464965911861-746a04b4bca6"],
  ["Dairy & Eggs", "photo-1628088062854-d1870b4553da"], ["Beverages", "photo-1544148103-0773bf10d330"],
  ["Snacks", "photo-1599490659213-e2b9527bd087"], ["Bakery", "photo-1509440159596-0249088772ff"],
];
const benefits = [
  { icon: Leaf, title: "Fresh Products", text: "Carefully selected by local stores." },
  { icon: Truck, title: "Fast Delivery", text: "Packed well and delivered on time." },
  { icon: Tag, title: "Affordable Prices", text: "Fair prices and regular discounts." },
  { icon: Lock, title: "Secure Payment", text: "Pay by card or cash on delivery." },
];
const steps = [
  ["Choose your groceries", "Browse stores and add items to your cart."],
  ["Check out", "Add your address and pick a payment method."],
  ["Receive your order", "Track the status until it reaches your door."],
];
const reveal = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.4 } };

export default function HomePage() {
  const router = useRouter();
  const { user, addToCart } = useApp();
  const [products, setProducts] = useState<Product[] | null>(null);

  useEffect(() => {
    api<{ items: Product[] }>("/api/products?limit=8").then((d) => setProducts(d.items)).catch(() => setProducts([]));
  }, []);

  return (
    <div className="home">
      <HeroBanner />

      <motion.section {...reveal} id="benefits">
        <div className="section-head"><h2>Why Choose GreenBasket?</h2></div>
        <div className="why-grid">
          {benefits.map(({ icon: Icon, title, text }) => (
            <article key={title}><i><Icon size={26} aria-hidden="true" /></i><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </motion.section>

      <motion.section {...reveal}>
        <div className="section-head"><h2>Featured products</h2><Link href="/shop">View all products</Link></div>
        <div className="product-grid">
          {!products && [1, 2, 3, 4].map((n) => <div key={n} className="skeleton skeleton-card" />)}
          {products?.map((p) => {
            const off = p.originalPrice && p.originalPrice > p.price ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
            return (
              <article className="product-card" key={p._id}>
                <WishButton product={p} />
                <Link href={`/products/${p._id}`} className="product-image">
                  {off > 0 && <span className="discount-tag">-{off}%</span>}
                  <Image src={p.imageUrl || "/next.svg"} alt={p.name} fill sizes="(max-width: 700px) 100vw, 25vw" />
                </Link>
                <div className="product-info">
                  <p className="product-store">{p.storeName}</p>
                  <h3>{p.name}</h3>
                  <p className="product-meta">{p.category} · {p.unit || "unit"} · {p.stock ? "In stock" : "Out of stock"}</p>
                  <div className="price"><strong>${p.price.toFixed(2)}</strong>{off > 0 && <del>${p.originalPrice!.toFixed(2)}</del>}</div>
                  <button type="button" className="primary-button" disabled={!p.stock} onClick={() => {
                    if (!user) { router.push("/login?redirect=/"); return; }
                    addToCart({ productId: p._id, name: p.name, price: p.price, image: p.imageUrl, storeName: p.storeName, unit: p.unit });
                  }}>Add to Cart</button>
                </div>
              </article>
            );
          })}
        </div>
        {products?.length === 0 && <div className="empty-state"><h2>No products available</h2></div>}
      </motion.section>

      <div id="offers" className="offers"><SpecialOffers /></div>

      <motion.section {...reveal} id="categories">
        <div className="section-head"><h2>Shop by category</h2></div>
        <div className="cat-row">
          {categories.map(([name, id]) => (
            <Link href="/shop" key={name} className="cat"><Image src={photo(id)} alt={name} width={500} height={300} /><span>{name}</span></Link>
          ))}
        </div>
      </motion.section>

      <motion.section {...reveal}>
        <div className="section-head"><h2>How it works</h2></div>
        <div className="info-grid steps">{steps.map(([t, d], i) => <article key={t}><b>{i + 1}</b><h3>{t}</h3><p>{d}</p></article>)}</div>
      </motion.section>

      <motion.section {...reveal} className="cta">
        <div><h2>Ready to fill your basket?</h2><p>Order today from stores near you.</p></div>
        <Link href="/shop" className="primary-button">Shop Now</Link>
      </motion.section>
    </div>
  );
}