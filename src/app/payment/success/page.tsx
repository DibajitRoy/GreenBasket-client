"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { api } from "@/lib/api";

export default function PaymentSuccessPage() {
  const { clearCart } = useApp();
  const sessionId = useSearchParams().get("session_id");
  const checked = useRef(false);
  const [status, setStatus] = useState("Verifying payment...");

  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    if (!sessionId) { setStatus("Payment session is missing."); return; }
    api<{ paymentStatus: string }>(`/api/payments/stripe/session/${encodeURIComponent(sessionId)}`)
      .then((data) => {
        if (data.paymentStatus === "Paid") { clearCart(); setStatus("Payment successful"); }
        else setStatus("Payment is not confirmed yet.");
      })
      .catch(() => setStatus("Payment could not be verified."));
  }, [sessionId, clearCart]);

  return (
    <div className="page-shell">
      <div className="auth-card" style={{ margin: "48px auto", textAlign: "center" }}>
        <h1>{status}</h1>
        <Link className="primary-button" href="/dashboard">Go to dashboard</Link>
      </div>
    </div>
  );
}