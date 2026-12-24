"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useApp } from "@/components/AppProvider";

export default function PaymentSuccessPage() {
  const { clearCart } = useApp();
  // clearCart is intentionally run once when the payment success route mounts.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { clearCart(); }, []);
  return (
    <div className="page-shell">
      <div className="auth-card" style={{ margin: "48px auto", textAlign: "center" }}>
        <h1>Payment successful</h1>
        <p>Your payment is complete. Stripe confirmation is being processed.</p>
        <Link className="primary-button" href="/dashboard">Go to dashboard</Link>
      </div>
    </div>
  );
}
