"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { api } from "@/lib/api";

export default function CheckoutPage() {
  const router = useRouter();
  const { user, cart } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Stripe");
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal + 2.5;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) { router.push("/login?redirect=/checkout"); return; }
    if (!cart.length) { setError("Your cart is empty"); return; }
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const order = await api<{ _id: string }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          items: cart.map((item) => ({ productId: item.productId, quantity: item.quantity })),
          deliveryAddress: { name: form.get("name"), phone: form.get("phone"), address: form.get("address"), city: form.get("city") },
          paymentMethod,
        }),
      });
      if (paymentMethod === "Stripe") {
        const payment = await api<{ paymentUrl: string }>("/api/payments/stripe/create", {
          method: "POST",
          body: JSON.stringify({ orderId: order._id }),
        });
        window.location.assign(payment.paymentUrl);
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-shell">
      <div className="page-heading"><div><p className="eyebrow">Final step</p><h1>Checkout</h1></div></div>
      <div className="cart-layout">
        <form className="auth-card" onSubmit={submit} style={{ width: "100%", boxShadow: "none", border: "1px solid var(--line)" }}>
          <h2 style={{ marginTop: 0, fontFamily: "Georgia, serif" }}>Delivery address</h2>
          <label htmlFor="name">Full name</label><input id="name" name="name" placeholder="Full name" required />
          <label htmlFor="phone">Phone number</label><input id="phone" name="phone" placeholder="+880" required />
          <label htmlFor="address">Address</label><input id="address" name="address" placeholder="Street address" required />
          <label htmlFor="city">City</label><input id="city" name="city" placeholder="City" required />
          <fieldset style={{ border: 0, padding: 0, marginTop: 18 }}>
            <legend style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>Payment method</legend>
            <label style={{ display: "flex", gap: 8, margin: "8px 0" }}><input type="radio" name="paymentMethod" value="Stripe" checked={paymentMethod === "Stripe"} onChange={() => setPaymentMethod("Stripe")} /> Stripe</label>
            <label style={{ display: "flex", gap: 8, margin: "8px 0" }}><input type="radio" name="paymentMethod" value="Cash on Delivery" checked={paymentMethod === "Cash on Delivery"} onChange={() => setPaymentMethod("Cash on Delivery")} /> Cash on Delivery</label>
          </fieldset>
          {error && <p style={{ color: "#b84b42" }}>{error}</p>}
          <button className="primary-button" type="submit" disabled={loading}>{loading ? "Placing order..." : "Continue to payment"} <span>→</span></button>
        </form>
        <aside className="cart-summary">
          <h2>Payment</h2>
          <div className="summary-row"><span>Stripe Checkout</span><strong>Available</strong></div>
          <div className="summary-row"><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
          <div className="summary-row"><span>Delivery</span><strong>$2.50</strong></div>
          <div className="summary-row summary-total"><span>Total</span><strong>${total.toFixed(2)}</strong></div>
        </aside>
      </div>
    </div>
  );
}
