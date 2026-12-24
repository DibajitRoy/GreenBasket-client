"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Script from "next/script";
import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { useApp } from "@/components/AppProvider";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, googleLogin, notify } = useApp();
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  function initializeGoogle() {
    if (!googleClientId || !googleButtonRef.current) return;
    const google = (window as unknown as {
      google?: {
        accounts?: {
          id?: {
            initialize: (options: { client_id: string; callback: (response: { credential: string }) => void }) => void;
            renderButton: (element: HTMLElement, options: Record<string, string | boolean>) => void;
          };
        };
      };
    }).google;
    google?.accounts?.id?.initialize({
      client_id: googleClientId,
      callback: async (response) => {
        setError("");
        setLoading(true);
        try {
          await googleLogin(response.credential);
          router.push(searchParams.get("redirect") || "/dashboard");
        } catch (err) {
          setError(err instanceof Error ? err.message : "Google login failed");
        } finally {
          setLoading(false);
        }
      },
    });
    google?.accounts?.id?.renderButton(googleButtonRef.current, {
      theme: "outline",
      size: "large",
      type: "standard",
      text: "continue_with",
      shape: "rectangular",
      width: "320",
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      await login(String(form.get("email")), String(form.get("password")));
      notify("Login successful");
      router.push(searchParams.get("redirect") || "/dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";
      setError(message);
      notify(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      {googleClientId && (
        <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onLoad={initializeGoogle} />
      )}
      <section className="login-shell" aria-label="GreenBasket login">
        <aside className="login-showcase">
          <Link href="/" className="login-brand" aria-label="GreenBasket home">
            <span className="login-brand-mark">G</span>
            <span>GreenBasket</span>
          </Link>
          <div className="login-showcase-copy">
            <p>Fresh food, thoughtfully delivered</p>
            <h2>Groceries made simple.</h2>
            <span>Shop fresh essentials, manage your weekly basket and get everything delivered with ease.</span>
          </div>
          <div className="login-produce" aria-hidden="true">
            <span className="produce produce-one">🥬</span>
            <span className="produce produce-two">🍅</span>
            <span className="produce produce-three">🥑</span>
          </div>
        </aside>

        <div className="login-content">
          <form className="login-form" onSubmit={submit}>
            <div className="login-form-heading">
              <p>Welcome back</p>
              <h1>Sign in to GreenBasket</h1>
              <span>Enter your details to continue shopping.</span>
            </div>

            <div className="login-field">
              <label htmlFor="email">Email address</label>
              <input id="email" name="email" type="email" placeholder="name@example.com" autoComplete="email" required />
            </div>
            <div className="login-field">
              <div className="login-label-row">
                <label htmlFor="password">Password</label>
                <a href="/forgot-password">Forgot password?</a>
              </div>
              <div className="login-password-input"><input id="password" name="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" autoComplete="current-password" required /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button></div>
            </div>

            {error && <p className="login-error" role="alert">{error}</p>}

            <button className="login-submit" type="submit" disabled={loading}>
              <span>{loading ? "Signing in…" : "Sign in"}</span>
              <b aria-hidden="true">→</b>
            </button>

            <div className="login-divider"><span>or continue with</span></div>
            <div ref={googleButtonRef} className="login-google">
              {!googleClientId && <button className="google-button" type="button" disabled>Google sign-in not configured</button>}
            </div>

            <p className="login-signup">New to GreenBasket? <a href="/register">Create an account</a></p>
          </form>
        </div>
      </section>
    </main>
  );
}
