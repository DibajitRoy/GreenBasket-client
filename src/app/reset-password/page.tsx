"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const data = await api<{ message: string }>("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token: searchParams.get("token"), password: String(form.get("password")) }),
      });
      setMessage(data.message);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Password reset failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">Account recovery</p>
        <h1>Choose new password</h1>
        {!searchParams.get("token") && <p style={{ color: "#b84b42" }}>Reset token is missing.</p>}
        <label htmlFor="password">New password</label>
        <input id="password" name="password" type="password" minLength={6} required />
        {error && <p style={{ color: "#b84b42" }}>{error}</p>}
        {message && <p style={{ color: "#1f6a45" }}>{message}</p>}
        <button className="primary-button" type="submit" disabled={loading || !searchParams.get("token")}>{loading ? "Resetting…" : "Reset password"}</button>
        <p className="auth-switch"><Link href="/login">Back to login</Link></p>
      </form>
    </div>
  );
}
