
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { api } from "@/lib/api";

type User = {
  id: string;
  name: string;
  email: string;
  role: "customer" | "manager" | "admin";
  photoUrl?: string;
  phone?: string;
  address?: string;
};

type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  storeName?: string;
  unit?: string;
};

type AppContextValue = {
  user: User | null;
  token: string | null;
  cart: CartItem[];
  login: (email: string, password: string) => Promise<User>;
  googleLogin: (credential: string) => Promise<User>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    role: string;
    photoUrl?: string;
  }) => Promise<void>;
  notify: (message: string, tone?: "success" | "error") => void;
  updateUser: (updates: Partial<User>) => void;
  logout: () => void;
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    tone: "success" | "error";
  } | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  const cartHydrated = useRef(false);
  const skipNextCartSave = useRef(false);

  // Load saved user and cart
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedUser = localStorage.getItem("greenbasket_user");
        const savedCart = localStorage.getItem("greenbasket_cart");
        const savedToken = localStorage.getItem("greenbasket_token");

        setUser(savedUser ? JSON.parse(savedUser) as User : null);
        setToken(savedToken);
        setCart(savedCart ? JSON.parse(savedCart) as CartItem[] : []);
      } catch {
        localStorage.removeItem("greenbasket_user");
        localStorage.removeItem("greenbasket_cart");
        localStorage.removeItem("greenbasket_token");
      }

      setReady(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Save cart locally
  useEffect(() => {
    if (ready) {
      localStorage.setItem("greenbasket_cart", JSON.stringify(cart));
    }
  }, [cart, ready]);

  // Verify logged-in user
  useEffect(() => {
    if (!token || !ready) return;

    let cancelled = false;

    api<User>("/auth/me")
      .then((profile) => {
        if (cancelled) return;

        setUser(profile);
        localStorage.setItem(
          "greenbasket_user",
          JSON.stringify(profile)
        );
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem("greenbasket_token");
          localStorage.removeItem("greenbasket_user");
          setToken(null);
          setUser(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, ready]);

  // Load cart from server
  useEffect(() => {
    if (!user) {
      cartHydrated.current = false;
      return;
    }

    let cancelled = false;

    api<{ items: CartItem[] }>("/cart")
      .then((data) => {
        if (cancelled) return;

        skipNextCartSave.current = true;
        setCart(data.items || []);
        cartHydrated.current = true;
      })
      .catch(() => {
        if (!cancelled) {
          cartHydrated.current = true;
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  // Sync cart with server
  useEffect(() => {
    if (!user || !cartHydrated.current) return;

    if (skipNextCartSave.current) {
      skipNextCartSave.current = false;
      return;
    }

    void api("/cart", {
      method: "PUT",
      body: JSON.stringify({ items: cart }),
    }).catch(() => undefined);
  }, [cart, user?.id]);

  // Notification
  const notify = (
    message: string,
    tone: "success" | "error" = "success"
  ) => {
    setToast({ message, tone });

    window.setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Email login
  const login = async (
    email: string,
    password: string
  ): Promise<User> => {
    const data = await api<{
      token: string;
      user: User;
    }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    localStorage.setItem("greenbasket_token", data.token);
    localStorage.setItem(
      "greenbasket_user",
      JSON.stringify(data.user)
    );

    document.cookie =
      `greenbasket_token=${encodeURIComponent(data.token)}; Path=/; Max-Age=604800; SameSite=Lax`;

    setToken(data.token);
    setUser(data.user);

    return data.user;
  };

  // Google login
  const googleLogin = async (
    credential: string
  ): Promise<User> => {
    const data = await api<{
      token: string;
      user: User;
    }>("/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    });

    localStorage.setItem("greenbasket_token", data.token);
    localStorage.setItem(
      "greenbasket_user",
      JSON.stringify(data.user)
    );

    document.cookie =
      `greenbasket_token=${encodeURIComponent(data.token)}; Path=/; Max-Age=604800; SameSite=Lax`;

    setToken(data.token);
    setUser(data.user);

    return data.user;
  };

  // Register
  const register = async (data: {
    name: string;
    email: string;
    password: string;
    role: string;
    photoUrl?: string;
  }): Promise<void> => {
    await api("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        ...data,
        role:
          data.role === "Store Manager"
            ? "manager"
            : "customer",
      }),
    });
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("greenbasket_token");
    localStorage.removeItem("greenbasket_user");

    document.cookie =
      "greenbasket_token=; Path=/; Max-Age=0; SameSite=Lax";

    setToken(null);
    setUser(null);
    setCart([]);
    cartHydrated.current = false;
  };

  // Add to cart
  const addToCart = (
    item: Omit<CartItem, "quantity">
  ) => {
    setCart((current) => {
      const existing = current.find(
        (entry) => entry.productId === item.productId
      );

      if (existing) {
        return current.map((entry) =>
          entry.productId === item.productId
            ? {
                ...entry,
                quantity: entry.quantity + 1,
              }
            : entry
        );
      }

      return [...current, { ...item, quantity: 1 }];
    });

    notify(`${item.name} added to cart`);
  };

  // Update quantity
  const updateQuantity = (
    productId: string,
    quantity: number
  ) => {
    setCart((current) => {
      const item = current.find(
        (entry) => entry.productId === productId
      );

      if (quantity <= 0) {
        if (item) {
          notify(`${item.name} removed from cart`);
        }

        return current.filter(
          (entry) => entry.productId !== productId
        );
      }

      return current.map((entry) =>
        entry.productId === productId
          ? { ...entry, quantity }
          : entry
      );
    });
  };

  // Clear cart
  const clearCart = () => {
    setCart([]);
  };

  // Update user
  const updateUser = (updates: Partial<User>) => {
    setUser((current) => {
      if (!current) return current;

      const updated = { ...current, ...updates };

      localStorage.setItem(
        "greenbasket_user",
        JSON.stringify(updated)
      );

      return updated;
    });
  };

  const value = useMemo(
    () => ({
      user,
      token,
      cart,
      login,
      googleLogin,
      register,
      notify,
      updateUser,
      logout,
      addToCart,
      updateQuantity,
      clearCart,
    }),
    [user, token, cart]
  );

  return (
    <AppContext.Provider value={value}>
      {children}

      {!ready && (
        <div
          role="status"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "#f6f8f6",
            display: "grid",
            placeContent: "center",
            justifyItems: "center",
            gap: 14,
          }}
        >
          <span
            className="loading loading-spinner loading-lg"
            style={{ color: "#2d7048" }}
          />
          <strong
            style={{
              color: "#163b2b",
              fontSize: 20,
            }}
          >
            GreenBasket
          </strong>
        </div>
      )}

      {toast && (
        <div
          className={`app-toast app-toast-${toast.tone}`}
          role="status"
          aria-live="polite"
        >
          <span className="app-toast-icon" aria-hidden="true">
            {toast.tone === "success" ? "✓" : "!"}
          </span>

          <div className="app-toast-copy">
            <strong>
              {toast.tone === "success"
                ? "Success"
                : "Something went wrong"}
            </strong>
            <span>{toast.message}</span>
          </div>

          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error(
      "useApp must be used inside AppProvider"
    );
  }

  return context;
}
