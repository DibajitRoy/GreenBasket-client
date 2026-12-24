"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { register, notify } = useApp();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    const confirmPassword = String(form.get("confirmPassword"));
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      notify("Passwords do not match.", "error");
      setLoading(false);
      return;
    }
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError("Password must contain uppercase and lowercase letters and be at least 6 characters.");
      notify("Password does not meet the requirements.", "error");
      setLoading(false);
      return;
    }
    try {
      await register({ name: String(form.get("name")), email: String(form.get("email")), password, role: String(form.get("role")), photoUrl: String(form.get("photoUrl") || "") });
      notify("Registration successful");
      router.push("/login");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Registration failed";
      setError(message);
      notify(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page gb-auth-page">
      <section className="gb-auth-shell" aria-label="Create GreenBasket account">
        <aside className="gb-auth-aside">
          <p>GreenBasket</p>
          <h2>Fresh essentials,<br />delivered thoughtfully.</h2>
          <span>Create an account to shop, save carts and track every order in one place.</span>
        </aside>
        <form className="gb-auth-form" onSubmit={submit}>
          <div className="gb-auth-heading">
            <p>New account</p>
            <h1>Create your account</h1>
            <span>Join GreenBasket and start shopping.</span>
          </div>
          <div className="gb-auth-grid">
            <div className="gb-form-field"><label htmlFor="name">Full name</label><input id="name" name="name" type="text" placeholder="Your name" required /></div>
            <div className="gb-form-field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" placeholder="you@example.com" required /></div>
          </div>
          <div className="gb-form-field">
            <label htmlFor="photoUrl">Photo URL <small>(optional)</small></label>
            <input id="photoUrl" name="photoUrl" type="url" placeholder="https://..." />
          </div>
          <div className="gb-form-field">
            <label htmlFor="role">Account role</label>
            <select id="role" name="role"><option>Normal User</option><option>Store Manager</option></select>
          </div>
          <div className="gb-password-field">
            <label htmlFor="password">Password</label>
            <div><input id="password" name="password" type={showPassword ? "text" : "password"} minLength={6} placeholder="Use uppercase and lowercase" autoComplete="new-password" required /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button></div>
          </div>
          <div className="gb-password-field">
            <label htmlFor="confirmPassword">Confirm password</label>
            <div><input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? "text" : "password"} minLength={6} placeholder="Re-enter password" autoComplete="new-password" required /><button type="button" onClick={() => setShowConfirmPassword((value) => !value)} aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}>{showConfirmPassword ? "Hide" : "Show"}</button></div>
          </div>
          {error && <p className="gb-auth-error" role="alert">{error}</p>}
          <button className="gb-auth-submit" type="submit" disabled={loading}>{loading ? "Creating account…" : "Create account"} <b>→</b></button>
          <p className="gb-auth-switch">Already have an account? <a href="/login">Sign in</a></p>
        </form>
      </section>
    </main>
  );
}
