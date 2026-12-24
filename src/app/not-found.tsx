import Link from "next/link";

export default function NotFound() {
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: "center" }}>
        <p className="eyebrow">Error 404</p>
        <h1>Page not found</h1>
        <p>This aisle does not exist, but the market is still open.</p>
        <Link href="/" className="primary-button" style={{ width: "100%", justifyContent: "center", marginTop: 22 }}>Back to homepage <span>→</span></Link>
      </div>
    </div>
  );
}
