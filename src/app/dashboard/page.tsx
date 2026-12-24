"use client";

import { FormEvent, useEffect, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { api } from "@/lib/api";

type Stats = Record<string, number | unknown>;
type Manager = { _id: string; name: string; email: string; active: boolean };
type Transaction = { _id: string; transactionId: string; orderNumber: string; customer: string; amount: number; paymentStatus: string };
type Product = { _id: string; name: string; category: string; price: number; stock: number; unit?: string; storeName?: string };
type Order = { _id: string; orderNumber: string; customerName?: string; totalAmount: number; paymentStatus: string; orderStatus: string };
type Store = { _id: string; name: string; address?: string; active: boolean };

export default function DashboardPage() {
  const { user, notify, updateUser } = useApp();
  const [stats, setStats] = useState<Stats | null>(null);
  const [managers, setManagers] = useState<Manager[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    if (!user) return;
    try {
      setStats(await api<Stats>(`/api/dashboard/${user.role}`));
      if (user.role === "admin") {
        setManagers((await api<{ items: Manager[] }>("/api/admin/managers")).items);
        setTransactions((await api<{ items: Transaction[] }>("/api/transactions")).items);
        setStores((await api<{ items: Store[] }>("/api/admin/stores")).items);
      }
      if (user.role === "manager" || user.role === "admin" || user.role === "customer") {
        setProducts((await api<{ items: Product[] }>("/api/products?page=1&limit=50")).items);
        setOrders((await api<{ items: Order[] }>("/api/orders")).items);
      }
    } catch {
      setMessage("Dashboard data could not be loaded.");
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
    // load reads the current authenticated user and dashboard APIs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.role]);

  async function toggleManager(manager: Manager) {
    await api(`/api/admin/managers/${manager._id}/status`, { method: "PATCH", body: JSON.stringify({ active: !manager.active }) });
    await load();
  }

  async function addProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = {
      name: String(form.get("name")),
      category: String(form.get("category")),
      description: String(form.get("description")),
      price: Number(form.get("price")),
      originalPrice: Number(form.get("price")),
      stock: Number(form.get("stock")),
      unit: String(form.get("unit")),
      storeName: String(form.get("storeName")),
      imageUrl: String(form.get("imageUrl")),
    };
    await api("/api/products", { method: "POST", body: JSON.stringify(body) });
    event.currentTarget.reset();
    setMessage("Product added successfully.");
    await load();
  }

  async function deleteProduct(id: string) {
    await api(`/api/products/${id}`, { method: "DELETE" });
    setMessage("Product deleted.");
    await load();
  }

  async function editProduct(product: Product) {
    const name = window.prompt("Product name", product.name);
    if (name === null) return;
    const price = window.prompt("Price", String(product.price));
    if (price === null) return;
    const stock = window.prompt("Stock", String(product.stock));
    if (stock === null) return;
    await api(`/api/products/${product._id}`, {
      method: "PATCH",
      body: JSON.stringify({ name, price: Number(price), stock: Number(stock) }),
    });
    setMessage("Product updated.");
    await load();
  }

  async function updateOrder(id: string, orderStatus: string) {
    await api(`/api/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ orderStatus }) });
    await load();
  }

  async function updateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const data = await api<{ message: string; user?: { name: string; phone?: string; address?: string } }>("/api/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({ name: String(form.get("name")), phone: String(form.get("phone")), address: String(form.get("address")) }),
      });
      setMessage(data.message || "Profile updated.");
      notify(data.message || "Profile updated.");
      if (data.user) {
        const saved = localStorage.getItem("greenbasket_user");
        const current = saved ? JSON.parse(saved) : null;
        localStorage.setItem("greenbasket_user", JSON.stringify({ ...current, ...data.user }));
        updateUser(data.user);
      }
    } catch (error) {
      const messageText = error instanceof Error ? error.message : "Profile update failed.";
      setMessage(messageText);
      notify(messageText, "error");
    }
  }

  async function addStore(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api("/api/admin/stores", { method: "POST", body: JSON.stringify({ name: String(form.get("name")), address: String(form.get("address")) }) });
    event.currentTarget.reset();
    setMessage("Store added.");
    await load();
  }

  if (!user) return <div className="page-shell"><div className="empty-state"><h2>Please login</h2></div></div>;

  const statEntries = Object.entries(stats || {}).filter(([, value]) => typeof value === "number").slice(0, 8);

  return (
    <div className="page-shell">
      <div className="page-heading"><div><p className="eyebrow">{user.role} dashboard</p><h1>Welcome, {user.name}</h1></div></div>
      {message && <p style={{ color: "#1f6a45" }}>{message}</p>}
      <div className="category-grid">
        {statEntries.map(([key, value]) => (
          <article className="category-card" key={key}>
            <div>
              <h3 style={{ fontSize: 28 }}>{String(value)}</h3>
              <p>{key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase())}</p>
            </div>
          </article>
        ))}
      </div>
      {statEntries.length > 0 && (
        <section style={{ marginTop: 32 }}>
          <h2>Quick overview chart</h2>
          <div style={{ display: "grid", gap: 10, padding: 18, border: "1px solid var(--line)", borderRadius: 16 }}>
            {statEntries.slice(0, 6).map(([key, value]) => (
              <div key={key}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}><span>{key}</span><strong>{String(value)}</strong></div>
                <div style={{ height: 8, marginTop: 5, borderRadius: 99, background: "#edf2e5" }}>
                  <div style={{ height: "100%", width: `${Math.min(100, (Number(value) || 0) * 8)}%`, borderRadius: 99, background: "#73a925" }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {user.role === "admin" && (
        <>
          <section style={{ marginTop: 40 }}>
            <h2>Store Managers</h2>
            {managers.map((manager) => <div className="cart-item" style={{ gridTemplateColumns: "1fr auto" }} key={manager._id}><div><strong>{manager.name}</strong><p>{manager.email}</p></div><button className="primary-button" type="button" onClick={() => void toggleManager(manager)}>{manager.active ? "Deactivate" : "Activate"}</button></div>)}
          </section>
          <section style={{ marginTop: 40 }}>
            <h2>Transactions</h2>
            {transactions.map((transaction) => <div className="cart-item" style={{ gridTemplateColumns: "1fr auto" }} key={transaction._id}><div><strong>{transaction.transactionId}</strong><p>{transaction.orderNumber} · {transaction.customer} · ${transaction.amount}</p></div><strong>{transaction.paymentStatus}</strong></div>)}
            {!transactions.length && <div className="empty-state"><h2>No transactions</h2></div>}
          </section>
          <section style={{ marginTop: 40 }}>
            <h2>Stores</h2>
            {stores.map((store) => <div className="cart-item" style={{ gridTemplateColumns: "1fr auto" }} key={store._id}><div><strong>{store.name}</strong><p>{store.address || "No address"}</p></div><strong>{store.active ? "Active" : "Inactive"}</strong></div>)}
            <form className="auth-card" onSubmit={addStore} style={{ width: "100%", maxWidth: 700 }}>
              <label htmlFor="storeName">Store name</label><input id="storeName" name="name" required />
              <label htmlFor="storeAddress">Address</label><input id="storeAddress" name="address" />
              <button className="primary-button" type="submit">Add store</button>
            </form>
          </section>
        </>
      )}

      {user.role === "manager" && (
        <section style={{ marginTop: 40 }}>
          <h2>Add Product</h2>
          <form className="auth-card" onSubmit={addProduct} style={{ width: "100%", maxWidth: 700 }}>
            {["name", "category", "description", "price", "stock", "unit", "storeName", "imageUrl"].map((field) => (
              <div key={field}><label htmlFor={field}>{field}</label><input id={field} name={field} required={field !== "description" && field !== "imageUrl"} type={field === "price" || field === "stock" ? "number" : "text"} /></div>
            ))}
            <button className="primary-button" type="submit">Add Product</button>
          </form>
        </section>
      )}

      {(user.role === "manager" || user.role === "admin") && (
        <section style={{ marginTop: 40 }}>
          <h2>Products</h2>
          {products.map((product) => (
            <div className="cart-item" style={{ gridTemplateColumns: "1fr auto" }} key={product._id}>
              <div><strong>{product.name}</strong><p>{product.category} · {product.stock} in stock · ${product.price}</p></div>
              {user.role === "manager" && <div style={{ display: "flex", gap: 8 }}><button type="button" onClick={() => void editProduct(product)}>Edit</button><button type="button" onClick={() => void deleteProduct(product._id)}>Delete</button></div>}
            </div>
          ))}
          <h2 style={{ marginTop: 30 }}>Orders</h2>
          {orders.map((order) => <div className="cart-item" style={{ gridTemplateColumns: "1fr auto" }} key={order._id}><div><strong>{order.orderNumber}</strong><p>{order.customerName || "Customer"} · ${order.totalAmount} · {order.paymentStatus}</p></div>{user.role === "manager" ? <select value={order.orderStatus} onChange={(event) => void updateOrder(order._id, event.target.value)}>{["Pending", "Confirmed", "Processing", "Ready for Delivery", "Out for Delivery", "Delivered", "Cancelled"].map((status) => <option key={status}>{status}</option>)}</select> : <strong>{order.orderStatus}</strong>}</div>)}
        </section>
      )}

      {user.role === "customer" && (
        <section style={{ marginTop: 40 }}>
          <h2>My Orders</h2>
          {orders.length ? orders.map((order) => (
            <div className="cart-item" style={{ gridTemplateColumns: "1fr auto" }} key={order._id}>
              <div><strong>{order.orderNumber}</strong><p>${order.totalAmount} · {order.paymentStatus}</p></div>
              <strong>{order.orderStatus}</strong>
            </div>
          )) : <div className="empty-state"><h2>No orders placed</h2></div>}
        </section>
      )}

      <section style={{ marginTop: 40 }}>
        <h2>Profile</h2>
        <form className="auth-card" onSubmit={updateProfile} style={{ width: "100%", maxWidth: 700 }}>
          <label htmlFor="name">Name</label><input id="name" name="name" defaultValue={user.name} />
          <label htmlFor="phone">Phone</label><input id="phone" name="phone" defaultValue={user.phone || ""} />
          <label htmlFor="address">Address</label><input id="address" name="address" defaultValue={user.address || ""} />
          <button className="primary-button" type="submit">Update profile</button>
        </form>
      </section>
    </div>
  );
}
