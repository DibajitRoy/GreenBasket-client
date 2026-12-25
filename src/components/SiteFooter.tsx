"use client";

import Image from "next/image";
import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="gb-footer">
      <div className="gb-footer-inner">
        <div className="gb-footer-brand">
          <Link href="/" className="footer-logo" aria-label="GreenBasket home"><Image src="/logo-white.png" alt="GreenBasket" fill sizes="220px" /></Link>
          <p>Fresh groceries, honest prices and reliable delivery from trusted local stores.</p>
        </div>
        <div><h3>Shop</h3><Link href="/shop">All products</Link><Link href="/shop">Fresh vegetables</Link><Link href="/shop">Fruit & berries</Link><Link href="/shop">Special offers</Link></div>
        <div><h3>Help</h3><Link href="/dashboard">Track order</Link><Link href="/cart">My cart</Link><Link href="/dashboard">My account</Link><a href="mailto:hello@greenbasket.com">Contact us</a></div>
        <div className="gb-footer-newsletter"><h3>Fresh deals in your inbox</h3><p>Weekly offers and seasonal picks.</p><form><input type="email" placeholder="Email address" aria-label="Email address" /><button type="submit" aria-label="Subscribe">→</button></form></div>
      </div>
      <div className="gb-footer-bottom"><span>© 2026 GreenBasket. All rights reserved.</span><div><a href="#" aria-label="X">𝕏</a><a href="#">Privacy</a><a href="#">Terms</a></div></div>
    </footer>
  );
}
