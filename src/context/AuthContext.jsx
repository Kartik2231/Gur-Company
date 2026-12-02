import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiRequest, ApiError } from "../services/api";

const AuthContext = createContext(null);
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const makeLineId = () => `cart-line-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
const normalizeCart = (saved) => (Array.isArray(saved) ? saved : []).flatMap((item) => {
  const count = Math.max(1, Number(item.qty) || 1);
  return Array.from({ length: count }, (_, index) => ({
    ...item,
    id: item.id ?? item.name ?? item.image,
    lineId: makeLineId(),
    qty: 1,
  }));
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [cart, setCart] = useState(() => normalizeCart(read("gcf_cart", [])));
  const [wishlist, setWishlist] = useState(() => read("gcf_wishlist", []));
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const wishlistRef = useRef(wishlist);
  const [toast, setToast] = useState(null);
  const notifyLoginRequired = () => setToast({ type: "warning", message: "Please login to continue." });

  useEffect(() => {
    let active = true;
    apiRequest("/api/auth/me")
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser);
      })
      .catch(error => {
        if (active && (!(error instanceof ApiError) || error.status !== 401)) {
          setAuthError(error.message);
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => { active = false; };
  }, []);

  useEffect(() => localStorage.setItem("gcf_cart", JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem("gcf_wishlist", JSON.stringify(wishlist)), [wishlist]);
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const refreshOrders = useCallback(async () => {
    if (!user) {
      setOrders([]);
      setOrdersError("");
      setOrdersLoading(false);
      return;
    }

    setOrdersLoading(true);
    setOrdersError("");
    try {
      const { orders: savedOrders } = await apiRequest("/api/orders");
      setOrders(Array.isArray(savedOrders) ? savedOrders : []);
    } catch (error) {
      setOrdersError(error.message);
    } finally {
      setOrdersLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (authLoading) return;
    refreshOrders();
  }, [authLoading, refreshOrders]);

  const login = async (email, password) => {
    const { user: authenticatedUser } = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAuthError("");
    setUser(authenticatedUser);
    return authenticatedUser;
  };

  const adminLogin = async (email, password) => {
    const { user: authenticatedUser } = await apiRequest("/api/auth/admin-login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAuthError("");
    setUser(authenticatedUser);
    return authenticatedUser;
  };

  const register = async (details) => {
    const { user: authenticatedUser } = await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(details),
    });
    setAuthError("");
    setUser(authenticatedUser);
    return authenticatedUser;
  };

  const logout = async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
      setUser(null);
      setOrders([]);
      setOrdersError("");
      setAuthError("");
      return true;
    } catch (error) {
      setAuthError(error.message);
      return false;
    }
  };

  const addToCart = (product) => {
    const line = { ...product, id: product.id ?? product.name ?? product.image, lineId: makeLineId(), qty: 1 };
    setCart(items => [...items, line]);
    setToast({ type: "success", message: `${product.name} item is added to cart` });
    return line;
  };
  const addOrderItemsToCart = (products) => {
    const lines = products.map(product => ({
      ...product,
      id: product.id ?? product.name ?? product.image,
      lineId: makeLineId(),
      qty: Math.max(1, Math.min(100, Number(product.qty) || 1)),
    }));
    setCart(items => [...items, ...lines]);
    setToast({ type: "success", message: `${lines.length} ${lines.length === 1 ? "item is" : "items are"} added to cart` });
  };
  const removeFromCart = (lineId) => setCart(items => {
    const selected = items.find(item => item.lineId === lineId);
    if (selected) setToast({ type: "removed", message: `${selected.name} item is removed from cart` });
    return selected ? items.filter(item => item.lineId !== lineId) : items;
  });
  const clearCart = () => setCart([]);
  const removeCartItems = (lineIds) => {
    const selectedLineIds = new Set(lineIds);
    setCart(items => items.filter(item => !selectedLineIds.has(item.lineId)));
  };
  const addOrder = async (order) => {
    const { order: savedOrder } = await apiRequest("/api/orders", {
      method: "POST",
      body: JSON.stringify(order),
    });
    setOrders(current => [savedOrder, ...current.filter(item => item.id !== savedOrder.id)]);
    setOrdersError("");
    return savedOrder;
  };
  const submitOrderCancellation = async (orderId, details) => {
    const body = new FormData();
    body.append("issueType", details.issueType);
    body.append("reason", details.reason);
    body.append("customReason", details.customReason || "");
    body.append("resolution", details.resolution);
    if (details.evidence) body.append("evidence", details.evidence);

    const { order: updatedOrder } = await apiRequest(
      `/api/orders/${encodeURIComponent(orderId)}/cancellation`,
      { method: "POST", body }
    );
    setOrders(current => current.map(order => order.id === updatedOrder.id ? updatedOrder : order));
    setOrdersError("");
    setToast({ type: "success", message: "Your order request has been submitted." });
    return updatedOrder;
  };
  const toggleWishlist = (product) => {
    const normalizeName = (name) => String(name || "").trim().toLowerCase().replace(/\s+/g, " ");
    const matchesProduct = (item) =>
      (item.id != null && product.id != null && String(item.id) === String(product.id)) ||
      (item.name && product.name && normalizeName(item.name) === normalizeName(product.name));
    const productName = product.name || "Item";
    const existing = wishlistRef.current.find(matchesProduct);
    if (existing) {
      const nextWishlist = wishlistRef.current.filter(item => !matchesProduct(item));
      wishlistRef.current = nextWishlist;
      setWishlist(nextWishlist);
      setToast({ type: "removed", message: `${existing.name || productName} is removed from your wishlist` });
      return false;
    }

    const nextWishlist = [...wishlistRef.current, product];
    wishlistRef.current = nextWishlist;
    setWishlist(nextWishlist);
    setToast({ type: "success", message: `${productName} is added to your wishlist` });
    return true;
  };
  const removeFromWishlist = (id) => {
    const selected = wishlistRef.current.find(item => String(item.id) === String(id));
    if (!selected) return false;

    const nextWishlist = wishlistRef.current.filter(item => String(item.id) !== String(id));
    wishlistRef.current = nextWishlist;
    setWishlist(nextWishlist);
    setToast({ type: "removed", message: `${selected.name || "Item"} item is removed from your wishlist` });
    return true;
  };
  const value = useMemo(() => ({
    user,
    authLoading,
    authError,
    login,
    adminLogin,
    register,
    logout,
    cart,
    wishlist,
    orders,
    ordersLoading,
    ordersError,
    refreshOrders,
    toast,
    notifyLoginRequired,
    addToCart,
    addOrderItemsToCart,
    removeFromCart,
    clearCart,
    removeCartItems,
    addOrder,
    submitOrderCancellation,
    toggleWishlist,
    removeFromWishlist,
  }), [user, authLoading, authError, cart, wishlist, orders, ordersLoading, ordersError, refreshOrders, toast]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
export function useRequireLogin() {
  const { user, notifyLoginRequired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  return (callback) => {
    if (!user) {
      notifyLoginRequired();
      navigate("/login", { state: { from: `${location.pathname}${location.search}` } });
      return false;
    }
    callback?.();
    return true;
  };
}
