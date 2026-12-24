"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { motion } from "framer-motion";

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

const slides = [
  { title: "Fresh groceries,", accent: "delivered daily.", text: "Discover quality groceries from trusted local stores and enjoy reliable delivery at your convenience.", image: "/banner.png" },
  { title: "Seasonal produce,", accent: "picked with care.", text: "Shop crisp vegetables and fresh fruit selected for quality, flavor and everyday value.", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=88" },
  { title: "Your market,", accent: "at your doorstep.", text: "Find everyday essentials, pantry favorites and fresh picks in one simple shopping experience.", image: "https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=1600&q=88" },
];

const categories = [
  ["https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=240&q=80", "Vegetables"],
  ["https://images.unsplash.com/photo-1619566636858-adf3ef4640b1?auto=format&fit=crop&w=240&q=80", "Fresh Fruits"],
  ["https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=240&q=80", "Dairy & Eggs"],
  ["https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=240&q=80", "Beverages"],
  ["https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=240&q=80", "Snacks"],
  ["https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=240&q=80", "Bakery"],
  ["https://images.unsplash.com/photo-1585832770485-e68a5dbfad52?auto=format&fit=crop&w=240&q=80", "Household"],
  ["https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=240&q=80", "Others"],
];

export default function Home() {
  const { user, addToCart } = useApp();
  const router = useRouter();
  const [slide, setSlide] = useState(0);
  const [featured, setFeatured] = useState<ServerProduct[]>([]);

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % slides.length), 6000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    api<{ items: ServerProduct[] }>("/api/products?page=1&limit=4")
      .then((data) => setFeatured(data.items || []))
      .catch(() => setFeatured([]));
  }, []);

  const activeSlide = slides[slide];

  return (
    <main className="gb-home">
      <section className="gb-hero">
        <div className="gb-hero-copy">
          <p className="gb-kicker"><i /> Fresh · Healthy · Convenient</p>
          <motion.h1 key={slide} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35 }}>
            {activeSlide.title}<br /><span>{activeSlide.accent}</span>
          </motion.h1>
          <p>{activeSlide.text}</p>
          <Link href="/shop" className="gb-primary">Shop groceries <b>→</b></Link>
          <div className="gb-slider-dots" aria-label="Choose hero slide">
            {slides.map((item, index) => <button type="button" key={item.title} className={slide === index ? "active" : ""} onClick={() => setSlide(index)} aria-label={`Show slide ${index + 1}`} />)}
          </div>
        </div>
        <motion.div key={activeSlide.image} className="gb-hero-art" initial={{ opacity: .55, scale: 1.025 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .45 }}>
          <Image src={activeSlide.image} alt="Fresh groceries" fill sizes="55vw" priority />
        </motion.div>
      </section>

      <section id="categories" className="gb-categories" aria-label="Shop by category">
        {categories.map(([image, name]) => (
          <Link href="/shop" key={name}>
            <span><Image src={image} alt="" width={72} height={72} unoptimized /></span>
            <strong>{name}</strong>
          </Link>
        ))}
      </section>

      <section id="offers" className="gb-featured">
        <div className="gb-section-heading">
          <div><p>Handpicked for you</p><h2>Featured products</h2></div>
          <Link href="/shop">View all products <b>→</b></Link>
        </div>
        <div className="gb-featured-grid">
          {featured.map((product) => (
            <article className="gb-product-card" key={product._id}>
              <Link href={`/products/${product._id}`} className="gb-product-image">
                {product.originalPrice && product.originalPrice > product.price && <span>Offer</span>}
                <Image src={product.imageUrl || product.image || "/next.svg"} alt={product.name} fill sizes="(max-width: 700px) 50vw, 25vw" />
              </Link>
              <div className="gb-product-info">
                <p>{product.storeName || "GreenBasket Store"}</p>
                <h3><Link href={`/products/${product._id}`}>{product.name}</Link></h3>
                <div className="gb-product-price"><strong>${product.price.toFixed(2)}</strong>{product.originalPrice && product.originalPrice > product.price && <del>${product.originalPrice.toFixed(2)}</del>}</div>
                <button type="button" aria-label={`Add ${product.name} to cart`} onClick={() => {
                  if (!user) { router.push(`/login?redirect=/products/${product._id}`); return; }
                  addToCart({ productId: product._id, name: product.name, price: product.price, image: product.imageUrl || product.image, storeName: product.storeName, unit: product.unit });
                }}>Add to cart</button>
              </div>
            </article>
          ))}
          <article className="gb-special-offer">
            <div>
              <p>Seasonal offer</p>
              <h2>Fresh deals,<br />up to <strong>30% off</strong></h2>
              <span>On fruits and vegetables</span>
              <Link href="/shop">Shop offer <b>→</b></Link>
            </div>
            <Image src="https://images.unsplash.com/photo-1619566636858-adf3ef4640b1?auto=format&fit=crop&w=560&q=85" alt="" fill sizes="260px" />
          </article>
        </div>
      </section>

      <motion.section id="about" className="gb-benefits" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .25 }} transition={{ duration: .45 }}>
        {[
          ["01", "Fast home delivery", "Carefully packed and delivered on time."],
          ["02", "Secure checkout", "Clear, protected payment experiences."],
          ["03", "Fresh quality", "Products selected for freshness."],
          ["04", "Helpful support", "Assistance whenever you need it."],
        ].map(([number, title, text]) => (
          <div key={number}><span>{number}</span><p><strong>{title}</strong><small>{text}</small></p></div>
        ))}
      </motion.section>
    </main>
  );
}
