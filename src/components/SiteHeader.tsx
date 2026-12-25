"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { user, cart, logout } = useApp();

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="GreenBasket home">
          <span className="brand-logo"><Image src="/logo-h.png" alt="GreenBasket" fill sizes="230px" priority /></span>
        </Link>
        <nav className={open ? "nav-links nav-open" : "nav-links"} aria-label="Primary navigation">
          <Link href="/">Home</Link>
          <Link href="/shop">Shop</Link>
          <Link href="/wishlist">Wishlist</Link>
          <Link href="/#categories">Categories</Link>
          <Link href="/#offers">Offers</Link>
          <Link href="/#benefits">Why us</Link>
        </nav>
        <div className="header-actions">
          <Link href="/shop" className="search-link" aria-label="Search products">
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>
            <span>Search</span>
          </Link>
          {user ? (
            <div className="account-menu">
              <button type="button" className="profile-button" onClick={() => setAccountOpen((value) => !value)} aria-expanded={accountOpen} aria-label="Open account menu">
                {user.photoUrl ? <Image src={user.photoUrl} alt="" fill sizes="36px" unoptimized /> : user.name.charAt(0).toUpperCase()}
              </button>
              {accountOpen && (
                <div className="account-dropdown">
                  <div className="account-summary">
                    <span>{user.name.charAt(0).toUpperCase()}</span>
                    <div><strong>{user.name}</strong><small>{user.email}</small><em>{user.role}</em></div>
                  </div>
                  <Link href="/dashboard" onClick={() => setAccountOpen(false)}>Dashboard</Link>
                  <Link href="/dashboard" onClick={() => setAccountOpen(false)}>Profile</Link>
                  <Link href="/cart" onClick={() => setAccountOpen(false)}>My cart</Link>
                  <button type="button" onClick={logout}>Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="login-link">Sign in</Link>
              <Link href="/register" className="signup-link">Sign up</Link>
            </>
          )}
          {user && <Link href="/dashboard" className="account-link">Dashboard</Link>}
          <Link href="/cart" className="cart-link" aria-label="Shopping cart">
            <svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 7H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>
            <span>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
          </Link>
          <button className="menu-button" type="button" aria-label="Toggle navigation" onClick={() => setOpen((value) => !value)}><i /><i /><i /></button>
        </div>
      </div>
    </header>
  );
}
