"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const data = await api<{ message: string; resetUrl?: string }>("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: String(form.get("email")) }),
      });
      setMessage(data.resetUrl ? `${data.message} Development reset link: ${data.resetUrl}` : data.message);
      formElement.reset();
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
        <h1>Reset password</h1>
        <p>Enter your email to request a reset link.</p>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required />
        {error && <p style={{ color: "#b84b42" }}>{error}</p>}
        {message && <p style={{ color: "#1f6a45" }}>{message}</p>}
        <button className="primary-button" type="submit" disabled={loading}>{loading ? "Sending…" : "Send reset link"}</button>
        <p className="auth-switch"><Link href="/login">Back to login</Link></p>
      </form>
    </div>
  );
}
