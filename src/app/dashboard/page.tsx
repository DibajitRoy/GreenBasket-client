"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import StatsChart from "@/components/StatsChart";
import { useApp } from "@/components/AppProvider";
import { api } from "@/lib/api";

type Stats = Record<string, number | unknown>;
type Manager = { _id: string; name: string; email: string; active: boolean; storeId?: string; storeName?: string };
type Transaction = { _id: string; transactionId: string; orderNumber: string; customer: string; amount: number; paymentStatus: string };
type Product = { _id: string; name: string; category: string; description?: string; price: number; originalPrice?: number; imageUrl?: string; stock: number; unit?: string; storeName?: string };
type Order = { _id: string; orderNumber: string; customerName?: string; totalAmount: number; paymentStatus: string; orderStatus: string; createdAt?: string; items?: { storeName?: string }[] };
type Store = { _id: string; name: string; address?: string; active: boolean };

const categories = ["Vegetables", "Fruit", "Dairy & Eggs", "Beverages", "Snacks", "Bakery", "Household", "Others"];
const orderStatuses = ["Pending", "Confirmed", "Processing", "Ready for Delivery", "Out for Delivery", "Delivered", "Cancelled"];
const menus = {
  admin: ["Overview", "Managers", "Transactions", "Stores", "Products", "Orders", "Profile"],
  manager: ["Overview", "Add Product", "My Store", "Orders", "Profile"],
  customer: ["Overview", "My Orders", "Profile"],
};
const row = { gridTemplateColumns: "1fr auto" };
const formStyle = { width: "100%", maxWidth: 700 };
const label = (key: string) => key.replace(/([A-Z])/g, " $1").replace(/^./, (l) => l.toUpperCase());
const date = (value?: string) => (value ? new Date(value).toLocaleDateString() : "");
const storeNames = (order: Order) => [...new Set((order.items || []).map((i) => i.storeName).filter(Boolean))].join(", ");

export default function DashboardPage() {
  const { user, notify, updateUser } = useApp();
  const [tab, setTab] = useState("Overview");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [stats, setStats] = useState<Stats>({});
  const [managers, setManagers] = useState<Manager[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [filter, setFilter] = useState("All");
  const [editing, setEditing] = useState<Product | null>(null);

  async function load() {
    if (!user) return;
    try {
      setStats(await api<Stats>(`/api/dashboard/${user.role}`));
      setOrders((await api<{ items: Order[] }>("/api/orders")).items);
      if (user.role === "admin") {
        setManagers((await api<{ items: Manager[] }>("/api/admin/managers")).items);
        setStores((await api<{ items: Store[] }>("/api/admin/stores")).items);
        setProducts((await api<{ items: Product[] }>("/api/products?page=1&limit=50")).items);
      }
      if (user.role === "manager") {
        setProducts((await api<{ items: Product[] }>("/api/manager/products")).items);
      }
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Dashboard data could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.role]);

  useEffect(() => {
    if (user?.role !== "admin") return;
    const query = filter === "All" ? "" : `&paymentStatus=${encodeURIComponent(filter)}`;
    api<{ items: Transaction[] }>(`/api/transactions?limit=100${query}`)
      .then((data) => setTransactions(data.items))
      .catch(() => setError("Transactions could not be loaded."));
  }, [user?.role, filter]);

  // Runs an API action, shows a toast and reloads the data.
  async function run(action: () => Promise<unknown>, success: string) {
    setSaving(true);
    try {
      await action();
      notify(success);
      await load();
      return true;
    } catch (e) {
      notify(e instanceof Error ? e.message : "Something went wrong.", "error");
      return false;
    } finally {
      setSaving(false);
    }
  }

  const send = (path: string, method: string, body?: object) =>
    api(path, { method, body: body ? JSON.stringify(body) : undefined });

  async function uploadImage(file: File) {
    if (file.size > 1_500_000) throw new Error("Image must be 1.5 MB or smaller.");
    const imageData = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read image"));
      reader.readAsDataURL(file);
    });
    const data = await api<{ imageUrl: string }>("/api/uploads/product-image", { method: "POST", body: JSON.stringify({ imageData }) });
    return data.imageUrl;
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const target = editing;
    const ok = await run(async () => {
      const file = form.get("imageFile");
      const imageUrl = file instanceof File && file.size > 0 ? await uploadImage(file) : String(form.get("imageUrl") || "");
      const body = {
        name: String(form.get("name")),
        category: String(form.get("category")),
        description: String(form.get("description")),
        price: Number(form.get("price")),
        originalPrice: Number(form.get("originalPrice") || form.get("price")),
        stock: Number(form.get("stock")),
        unit: String(form.get("unit")),
        imageUrl,
      };
      await send(target ? `/api/products/${target._id}` : "/api/products", target ? "PATCH" : "POST", body);
    }, target ? "Product updated." : "Product added successfully.");
    if (ok) {
      element.reset();
      if (target) { setEditing(null); setTab("My Store"); }
    }
  }

  async function updateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = {
      name: String(form.get("name")),
      phone: String(form.get("phone")),
      address: String(form.get("address")),
      photoUrl: String(form.get("photoUrl")),
    };
    await run(async () => {
      await send("/api/auth/profile", "PATCH", body);
      updateUser(body);
    }, "Profile updated.");
  }

  async function addStore(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const ok = await run(() => send("/api/admin/stores", "POST", { name: String(form.get("name")), address: String(form.get("address")) }), "Store added.");
    if (ok) element.reset();
  }

  if (!user) return <div className="page-shell"><div className="empty-state"><h2>Please login</h2><Link href="/login" className="primary-button">Login</Link></div></div>;

  const statEntries = Object.entries(stats).filter(([, value]) => typeof value === "number");
  const empty = (text: string) => <div className="empty-state"><h2>{text}</h2></div>;

  const productForm = (
    <section>
      <h2>{editing ? "Edit Product" : "Add Product"}</h2>
      <form className="auth-card" key={editing?._id || "new"} onSubmit={saveProduct} style={formStyle}>
        <label htmlFor="store">Store name</label>
        <input id="store" value={editing?.storeName || products[0]?.storeName || "Your assigned store"} readOnly />
        <label htmlFor="pname">Product name</label>
        <input id="pname" name="name" defaultValue={editing?.name} required />
        <label htmlFor="category">Category</label>
        <select id="category" name="category" defaultValue={editing?.category || categories[0]}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <label htmlFor="description">Description</label>
        <input id="description" name="description" defaultValue={editing?.description} />
        <label htmlFor="originalPrice">Regular price</label>
        <input id="originalPrice" name="originalPrice" type="number" step="0.01" min="0.01" defaultValue={editing?.originalPrice} />
        <label htmlFor="price">Selling / discounted price</label>
        <input id="price" name="price" type="number" step="0.01" min="0.01" defaultValue={editing?.price} required />
        <label htmlFor="stock">Stock quantity</label>
        <input id="stock" name="stock" type="number" step="1" min="0" defaultValue={editing?.stock} required />
        <label htmlFor="unit">Unit</label>
        <input id="unit" name="unit" defaultValue={editing?.unit} placeholder="500 g" required />
        <label htmlFor="imageFile">Upload image</label>
        <input id="imageFile" name="imageFile" type="file" accept="image/png,image/jpeg,image/webp" />
        <label htmlFor="imageUrl">Or image URL</label>
        <input id="imageUrl" name="imageUrl" type="url" defaultValue={editing?.imageUrl} />
        <button className="primary-button" type="submit" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Add Product"}</button>
        {editing && <button type="button" onClick={() => { setEditing(null); setTab("My Store"); }}>Cancel</button>}
      </form>
    </section>
  );

  const orderList = (list: Order[]) => list.length ? list.map((order) => (
    <div className="cart-item" style={row} key={order._id}>
      <div>
        <strong>{order.orderNumber}</strong>
        <p>{storeNames(order)}{user.role !== "customer" && ` · ${order.customerName || "Customer"}`}</p>
        <p>{date(order.createdAt)} · ${order.totalAmount.toFixed(2)} · {order.paymentStatus}</p>
      </div>
      <div style={{ display: "grid", justifyItems: "end", gap: 8 }}>
        {user.role === "manager" ? (
          <select aria-label={`Status of ${order.orderNumber}`} value={order.orderStatus} disabled={saving || order.orderStatus === "Cancelled"}
            onChange={(e) => void run(() => send(`/api/orders/${order._id}/status`, "PATCH", { orderStatus: e.target.value }), "Order status updated.")}>
            {orderStatuses.map((s) => <option key={s} disabled={s === "Pending"}>{s}</option>)}
          </select>
        ) : <strong>{order.orderStatus}</strong>}
        {user.role === "customer" && order.orderStatus === "Pending" && (
          <button type="button" disabled={saving} onClick={() => void run(() => send(`/api/orders/${order._id}/status`, "PATCH", { orderStatus: "Cancelled" }), "Order cancelled.")}>Cancel order</button>
        )}
      </div>
    </div>
  )) : empty("No orders placed");

  return (
    <div className="dash">
      <div className="page-heading"><div><p className="eyebrow">{user.role} dashboard</p><h1>Welcome, {user.name}</h1></div></div>
      <div className="dash-body">
        <aside className="dash-side">
          <strong className="dash-user">{user.name}<br /><small>{user.email}</small></strong>
          {menus[user.role].map((item) => (
            <button key={item} type="button" className={tab === item ? "dash-nav active" : "dash-nav"} onClick={() => { setTab(item); setEditing(null); }}>{item}</button>
          ))}
          {user.role === "customer" && <Link href="/cart" className="dash-nav">My cart</Link>}
        </aside>

        <div className="dash-main">
          {error && <p role="alert" style={{ color: "#b84b42" }}>{error} <button type="button" onClick={() => void load()}>Retry</button></p>}
          {loading ? (
            <div className="stat-grid">{[1, 2, 3, 4].map((n) => <div key={n} className="skeleton skeleton-card" />)}</div>
          ) : (
            <>
              {tab === "Overview" && (
                <>
                  <div className="stat-grid">
                    {statEntries.map(([key, value]) => (
                      <article className="stat-card" key={key}>
                        <p>{label(key)}</p><h3>{Number(value).toLocaleString()}</h3>
                      </article>
                    ))}
                  </div>
                  <h2>Quick overview chart</h2>
                  <StatsChart data={statEntries} />
                  {user.role === "customer" && <><h2>Recent orders</h2>{orderList(orders.slice(0, 5))}</>}
                </>
              )}

              {tab === "Managers" && (
                <section>
                  <h2>Store Managers</h2>
                  {!managers.length && empty("No managers yet")}
                  {managers.map((manager) => (
                    <div className="cart-item" style={row} key={manager._id}>
                      <div><strong>{manager.name}</strong><p>{manager.email} · {manager.storeName || "No store assigned"}</p></div>
                      <div style={{ display: "grid", gap: 8, justifyItems: "end" }}>
                        <select aria-label={`Assign store for ${manager.name}`} value={manager.storeId || ""} disabled={saving}
                          onChange={(e) => { if (e.target.value) void run(() => send(`/api/admin/managers/${manager._id}/assign-store`, "PATCH", { storeId: e.target.value }), "Store assigned."); }}>
                          <option value="">Assign store</option>
                          {stores.map((s) => <option value={s._id} key={s._id}>{s.name}</option>)}
                        </select>
                        <button className="primary-button" type="button" disabled={saving}
                          onClick={() => void run(() => send(`/api/admin/managers/${manager._id}/status`, "PATCH", { active: !manager.active }), "Manager status updated.")}>
                          {manager.active ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </div>
                  ))}
                </section>
              )}

              {tab === "Transactions" && (
                <section>
                  <h2>Transactions</h2>
                  <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter transactions">
                    {["All", "Paid", "Unpaid", "Failed", "Cancelled"].map((s) => <option key={s}>{s}</option>)}
                  </select>
                  {!transactions.length && empty("No transactions")}
                  {transactions.map((t) => (
                    <div className="cart-item" style={row} key={t._id}>
                      <div style={{ overflowWrap: "anywhere" }}><strong>{t.transactionId}</strong><p>{t.orderNumber} · {t.customer} · ${t.amount}</p></div>
                      <strong>{t.paymentStatus}</strong>
                    </div>
                  ))}
                </section>
              )}

              {tab === "Stores" && (
                <section>
                  <h2>Stores</h2>
                  {!stores.length && empty("No stores yet")}
                  {stores.map((s) => (
                    <div className="cart-item" style={row} key={s._id}>
                      <div><strong>{s.name}</strong><p>{s.address || "No address"}</p></div>
                      <strong>{s.active ? "Active" : "Inactive"}</strong>
                    </div>
                  ))}
                  <form className="auth-card" onSubmit={addStore} style={formStyle}>
                    <label htmlFor="storeName">Store name</label><input id="storeName" name="name" required />
                    <label htmlFor="storeAddress">Address</label><input id="storeAddress" name="address" />
                    <button className="primary-button" type="submit" disabled={saving}>Add store</button>
                  </form>
                </section>
              )}

              {tab === "Add Product" && productForm}

              {(tab === "My Store" || tab === "Products") && (editing ? productForm : (
                <section>
                  <h2>Products</h2>
                  {!products.length && empty("No products available")}
                  {products.map((p) => (
                    <div className="cart-item" style={row} key={p._id}>
                      <div>
                        <strong>{p.name}</strong>
                        <p>{p.category} · {p.unit} · {p.stock} in stock · ${p.price}</p>
                        <p>{p.description}</p>
                      </div>
                      {user.role === "manager" && (
                        <div style={{ display: "flex", gap: 8 }}>
                          <button type="button" onClick={() => setEditing(p)}>Edit</button>
                          <button type="button" disabled={saving} onClick={() => { if (window.confirm(`Delete ${p.name}?`)) void run(() => send(`/api/products/${p._id}`, "DELETE"), "Product deleted."); }}>Delete</button>
                        </div>
                      )}
                    </div>
                  ))}
                </section>
              ))}

              {(tab === "Orders" || tab === "My Orders") && <section><h2>{tab}</h2>{orderList(orders)}</section>}

              {tab === "Profile" && (
                <section>
                  <h2>Profile</h2>
                  <form className="auth-card" key={`${user.name}|${user.phone}|${user.address}|${user.photoUrl}`} onSubmit={updateProfile} style={formStyle}>
                    <label htmlFor="name">Name</label><input id="name" name="name" defaultValue={user.name} required />
                    <label htmlFor="phone">Phone</label><input id="phone" name="phone" defaultValue={user.phone || ""} />
                    <label htmlFor="address">Address</label><input id="address" name="address" defaultValue={user.address || ""} />
                    <label htmlFor="photoUrl">Photo URL</label><input id="photoUrl" name="photoUrl" type="url" defaultValue={user.photoUrl || ""} />
                    <button className="primary-button" type="submit" disabled={saving}>{saving ? "Saving..." : "Update profile"}</button>
                  </form>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
