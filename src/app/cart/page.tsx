"use client";

import Image from "next/image";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";

export default function CartPage() {
  const { cart, updateQuantity, clearCart } = useApp();
  const total = cart.reduce((sum, product) => sum + product.price * product.quantity, 0);
  const totalQuantity = cart.reduce((sum, product) => sum + product.quantity, 0);

  if (!cart.length) {
    return (
      <div className="page-shell">
        <div className="page-heading"><div><p className="eyebrow">Your selection</p><h1>My cart</h1></div></div>
        <div className="empty-state"><h2>Your cart is empty</h2><p>Add products from the shop to continue.</p><Link href="/shop" className="primary-button" style={{ marginTop: 18 }}>Browse shop</Link></div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="page-heading"><div><p className="eyebrow">Your selection</p><h1>My cart</h1></div></div>
      <div className="cart-layout">
        <div>
          {cart.map((product) => (
            <article className="cart-item" key={product.productId}>
              <Image src={product.image || "/next.svg"} alt={product.name} width={100} height={96} />
              <div><h3>{product.name}</h3><p>{product.storeName} · {product.unit}</p><strong>${(product.price * product.quantity).toFixed(2)}</strong></div>
              <div className="quantity"><button type="button" onClick={() => updateQuantity(product.productId, product.quantity - 1)}>−</button><strong>{product.quantity}</strong><button type="button" onClick={() => updateQuantity(product.productId, product.quantity + 1)}>+</button><button type="button" onClick={() => updateQuantity(product.productId, 0)} aria-label={`Remove ${product.name}`}>Remove</button></div>
            </article>
          ))}
          <button type="button" onClick={clearCart} style={{ border: 0, background: "transparent", color: "#b84b42" }}>Remove all</button>
        </div>
        <aside className="cart-summary">
          <h2>Order summary</h2>
          <div className="summary-row"><span>Total quantity</span><strong>{totalQuantity}</strong></div>
          <div className="summary-row"><span>Subtotal</span><strong>${total.toFixed(2)}</strong></div>
          <div className="summary-row"><span>Delivery</span><strong>$2.50</strong></div>
          <div className="summary-row summary-total"><span>Total</span><strong>${(total + 2.5).toFixed(2)}</strong></div>
          <Link href="/checkout" className="primary-button">Proceed to checkout <span>→</span></Link>
        </aside>
      </div>
    </div>
  );
}
