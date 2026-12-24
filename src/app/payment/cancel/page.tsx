import Link from "next/link";

export default function PaymentCancelPage() {
  return (
    <div className="page-shell">
      <div className="auth-card" style={{ margin: "48px auto", textAlign: "center" }}>
        <h1>Payment cancelled</h1>
        <p>No charge was completed. You can return to checkout and try again.</p>
        <Link className="primary-button" href="/checkout">Return to checkout</Link>
      </div>
    </div>
  );
}
