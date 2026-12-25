import Link from "next/link";

export default function PaymentFailPage() {
  return (
    <div className="page-shell">
      <div className="auth-card" style={{ margin: "48px auto", textAlign: "center" }}>
        <h1>Payment failed</h1>
        <p>Your payment could not be completed. No successful charge was confirmed.</p>
        <Link className="primary-button" href="/checkout">Try again</Link>
      </div>
    </div>
  );
}
