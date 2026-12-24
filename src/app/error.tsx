"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: "center" }}>
        <p className="eyebrow">Something went wrong</p>
        <h1>Couldn&apos;t load this page</h1>
        <p>Please try again or return to the homepage.</p>
        <button className="primary-button" type="button" onClick={reset} style={{ width: "100%", justifyContent: "center", border: 0 }}>Try again <span>→</span></button>
      </div>
    </div>
  );
}
