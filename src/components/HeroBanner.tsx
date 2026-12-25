"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

const slides = [
  { bold: "Get fresh groceries", light: "Enjoy healthy life.", text: "Vegetables, fruit and daily essentials from local stores." },
  { bold: "Green picks today", light: "Straight to your door.", text: "Order in minutes and track your delivery." },
  { bold: "Save on your basket", light: "Eat better for less.", text: "Look out for discounts across our stores." },
];
const categories = ["All", "Vegetables", "Fruit", "Dairy & Eggs", "Beverages", "Snacks", "Bakery", "Household", "Others"];

export default function HeroBanner() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [category, setCategory] = useState("All");

  useEffect(() => {
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => window.clearInterval(timer);
  }, []);

  const slide = slides[index];

  return (
    <section className="hb">
      <motion.div key={index} className="hb-text" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        <span className="hb-pill">Home delivery from local stores</span>
        <h1>{slide.bold}<span>{slide.light}</span></h1>
        <p>{slide.text}</p>
        <div className="hb-search">
          <select aria-label="Select category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => <option key={c} value={c}>{c === "All" ? "Select category" : c}</option>)}
          </select>
          <button type="button" onClick={() => router.push(`/shop?category=${encodeURIComponent(category)}`)}>Shop Now</button>
        </div>
        <div className="hb-dots">
          {slides.map((s, i) => <button key={s.bold} type="button" aria-label={`Slide ${i + 1}`} className={i === index ? "active" : ""} onClick={() => setIndex(i)} />)}
        </div>
      </motion.div>
      <div className="hb-art">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero-man.png" alt="Delivery person carrying grocery bags" />
        <span className="hb-badge top">🥬 Fresh produce</span>
        <span className="hb-badge bottom">💵 Cash on delivery</span>
      </div>
    </section>
  );
}