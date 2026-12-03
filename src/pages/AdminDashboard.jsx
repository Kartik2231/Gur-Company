import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useProductCatalog } from "../context/ProductContext";
import { apiRequest } from "../services/api";
import logo from "../assets/The Gur Company Round Sticker Transparent 3.png";
import PasswordInput from "../components/PasswordInput";

const money = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
}).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "Date not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date not available"
    : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
};

function ProductManagement() {
  const { builtInProducts, refreshProducts } = useProductCatalog();
  const [products, setProducts] = useState([]);
  const [hiddenProductIds, setHiddenProductIds] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [savingProduct, setSavingProduct] = useState(false);
  const [updatingProductId, setUpdatingProductId] = useState("");
  const [productError, setProductError] = useState("");
  const [productMessage, setProductMessage] = useState("");
  const [image, setImage] = useState(null);
  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    tag: "",
    description: "",
  });

  useEffect(() => {
    let active = true;
    apiRequest("/api/admin/products")
      .then((result) => {
        if (!Array.isArray(result.products) || !Array.isArray(result.hiddenProductIds)) {
          throw new Error("The product list response was invalid.");
        }
        if (active) {
          setProducts(result.products);
          setHiddenProductIds(result.hiddenProductIds.map(String));
        }
      })
      .catch((error) => {
        if (active) setProductError(error.message);
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });

    return () => { active = false; };
  }, []);

  const catalogProducts = [
    ...builtInProducts.map((product) => ({
      ...product,
      isAvailable: !hiddenProductIds.includes(String(product.id)),
      isBuiltIn: true,
    })),
    ...products.map((product) => ({ ...product, isBuiltIn: false })),
  ];

  const handleAddProduct = async (event) => {
    event.preventDefault();
    const productForm = event.currentTarget;
    setProductError("");
    setProductMessage("");
    if (!image) {
      setProductError("Choose a product image before adding the product.");
      return;
    }

    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value.trim()));
    body.append("image", image);

    setSavingProduct(true);
    try {
      const result = await apiRequest("/api/admin/products", { method: "POST", body });
      if (!result.product?.id) throw new Error("The new product was not returned by the server.");
      setProducts((current) => [result.product, ...current]);
      setForm({ name: "", category: "", price: "", tag: "", description: "" });
      setImage(null);
      productForm.reset();
      setProductMessage("Product added and now visible in the Shop.");
      await refreshProducts();
    } catch (error) {
      setProductError(error.message);
    } finally {
      setSavingProduct(false);
    }
  };

  const toggleProductAvailability = async (product) => {
    setProductError("");
    setProductMessage("");
    setUpdatingProductId(String(product.id));
    try {
      const isAvailable = !product.isAvailable;
      await apiRequest(`/api/admin/products/${encodeURIComponent(product.id)}/availability`, {
        method: "POST",
        body: JSON.stringify({ isAvailable }),
      });
      if (product.isBuiltIn) {
        setHiddenProductIds((current) => isAvailable
          ? current.filter((id) => String(id) !== String(product.id))
          : [...current, String(product.id)]);
      } else {
        setProducts((current) => current.map((item) => item.id === product.id ? { ...item, isAvailable } : item));
      }
      setProductMessage(isAvailable ? "Product restored to the Shop." : "Product hidden from the Shop.");
      await refreshProducts();
    } catch (error) {
      setProductError(error.message);
    } finally {
      setUpdatingProductId("");
    }
  };

  return (
    <div className="admin-products">
      <section className="admin-password-card admin-product-add">
        <span className="admin-section-kicker">SHOP CATALOG</span>
        <h2>Add a product</h2>
        <p>New products will appear in the Shop and can be found through the website search.</p>
        <form className="admin-product-form" onSubmit={handleAddProduct}>
          <label>Product name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} maxLength={180} required /></label>
          <label>Category<input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} maxLength={100} placeholder="e.g. Gur Specials" required /></label>
          <label>Price (₹)<input type="number" min="0.01" max="10000000" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required /></label>
          <label>Product label <span className="admin-optional">(optional)</span><input value={form.tag} onChange={(event) => setForm({ ...form, tag: event.target.value })} maxLength={80} placeholder="e.g. Customer favourite" /></label>
          <label className="admin-product-description">Description<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength={1000} rows={3} required /></label>
          <label className="admin-product-image">Product image <span className="admin-optional">(JPEG, PNG or WebP; up to 3 MB)</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImage(event.target.files?.[0] || null)} required /></label>
          {productError && <p className="admin-form-message is-error" role="alert">{productError}</p>}
          {productMessage && <p className="admin-form-message" role="status">{productMessage}</p>}
          <button type="submit" disabled={savingProduct}>{savingProduct ? "Adding product..." : "Add product to Shop"}</button>
        </form>
      </section>

      <section className="admin-product-inventory">
        <div className="admin-list-heading">
          <div><span className="admin-section-kicker">STORE INVENTORY</span><h2>Manage products</h2></div>
          <span className="admin-product-count">{catalogProducts.length} products</span>
        </div>
        {loadingProducts ? <p className="admin-state" role="status">Loading products...</p>
          : productError && products.length === 0 ? <p className="admin-state is-error" role="alert">{productError}</p>
            : <div className="admin-product-list">
              {catalogProducts.map((product) => (
                <article className={`admin-product-row${product.isAvailable ? "" : " is-unavailable"}`} key={product.id}>
                  <img src={product.image} alt="" />
                  <div className="admin-product-copy">
                    <strong>{product.name}</strong>
                    <span>{product.category} · {money(product.price)}</span>
                    <small>{product.isBuiltIn ? "Existing Shop product" : "Dashboard product"}</small>
                  </div>
                  <span className={`admin-product-status${product.isAvailable ? "" : " is-unavailable"}`}>{product.isAvailable ? "Available" : "Hidden"}</span>
                  <button type="button" onClick={() => toggleProductAvailability(product)} disabled={updatingProductId === String(product.id)}>
                    {updatingProductId === String(product.id) ? "Saving..." : product.isAvailable ? "Hide" : "Restore"}
                  </button>
                </article>
              ))}
            </div>}
      </section>
    </div>
  );
}

function OrderCard({
  order,
  builtInProducts = [],
  cancelled = false,
  pendingPayment = false,
  onCancelOrder,
  cancellingOrder = false,
  onMarkDelivered,
  markingDelivered = false,
}) {
  return (
    <article className="admin-order-card">
      <div className="admin-order-heading">
        <div>
          <span className="admin-muted">ORDER</span>
          <h3>{order.id}</h3>
        </div>
        <span className={`admin-order-status${cancelled ? " is-cancelled" : ""}`}>{order.status}</span>
      </div>
      <div className="admin-order-summary">
        <strong>{money(order.total)}</strong>
        <span><span className="admin-order-summary-label">Payment</span>{order.paymentMethod === "upi" ? "UPI" : "Cash on delivery"} · {order.paymentStatus}</span>
      </div>
      {cancelled && (
        <div className="admin-cancellation-note">
          <strong>{order.resolution === "refund" ? "Refund requested" : `${order.resolution || "Cancellation"} requested`}</strong>
          <span>{order.customCancellationReason || order.cancellationReason || "No reason recorded"}</span>
          {order.refundStatus && <span>Refund: {order.refundStatus}</span>}
        </div>
      )}
      {pendingPayment && (
        <div className="admin-payment-pending-note">
          <div><span>Refund pending since</span><strong>{formatDate(order.cancelledAt || order.requestSubmittedAt)}</strong></div>
          <div><span>Expected approval / completion</span><strong>{formatDate(order.refundDueAt)}</strong></div>
          <div><span>Cancelled order</span><strong>{order.id}</strong></div>
          <p>This demo refund is expected to complete 24 hours after cancellation. No real payment is processed.</p>
        </div>
      )}
      <div className="admin-order-body">
        <section className="admin-order-customer" aria-label="Customer and delivery details">
          <h4>Customer &amp; delivery</h4>
          <div><span>Order date &amp; time</span><strong>{formatDate(order.placedAt)}</strong></div>
          <div><span>Customer</span><strong>{order.customer?.name || "Not provided"}</strong></div>
          <div><span>Phone</span><strong>{order.customer?.phone || "Not provided"}</strong></div>
          <div><span>Delivery location</span><strong>{order.customer?.address || "Not provided"}</strong></div>
        </section>
        <section className="admin-order-items" aria-label="Items in this order">
          <h4>Items in this order</h4>
          {(order.items || []).map((item, index) => (
            <div className="admin-order-item" key={`${order.id}-${item.id}-${index}`}>
              <OrderItemImage item={item} builtInProducts={builtInProducts} />
              <div className="admin-order-item-copy">
                <strong>{item.name}</strong>
                <span>Qty {item.qty} · {money(item.price)} each</span>
              </div>
              <Link to={`/product/${encodeURIComponent(item.id)}`}>Product</Link>
            </div>
          ))}
        </section>
      </div>
      {(onCancelOrder || onMarkDelivered) && order.status === "Confirmed" && !order.resolution && (
        <div className="admin-order-actions">
          {onCancelOrder && <button
            type="button"
            className="is-cancel"
            onClick={() => onCancelOrder(order)}
            disabled={cancellingOrder || markingDelivered}
          >
            {cancellingOrder ? "Cancelling..." : "Cancel order"}
          </button>}
          {onMarkDelivered && <button
            type="button"
            onClick={() => onMarkDelivered(order)}
            disabled={markingDelivered || cancellingOrder}
          >
            {markingDelivered ? "Updating..." : "Mark as delivered"}
          </button>}
        </div>
      )}
    </article>
  );
}

function OrderItemImage({ item, builtInProducts }) {
  const [failed, setFailed] = useState(false);
  const builtInImage = builtInProducts.find((product) => String(product.id) === String(item.id))?.image;
  const image = builtInImage || item.image;

  if (!image || failed) {
    return <div className="admin-item-placeholder" aria-hidden="true">G</div>;
  }

  return <img src={image} alt="" onError={() => setFailed(true)} />;
}

export default function AdminDashboard() {
  const { user, logout, adminLogin } = useAuth();
  const { builtInProducts } = useProductCatalog();
  const navigate = useNavigate();
  const [section, setSection] = useState("overview");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [orderActionError, setOrderActionError] = useState("");
  const [markingDeliveredId, setMarkingDeliveredId] = useState("");
  const [cancellingOrderId, setCancellingOrderId] = useState("");
  const [password, setPassword] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [switchEmail, setSwitchEmail] = useState("");
  const [switchPassword, setSwitchPassword] = useState("");
  const [switchAccountError, setSwitchAccountError] = useState("");
  const [switchingAccount, setSwitchingAccount] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest("/api/admin/orders")
      .then(({ orders: savedOrders }) => {
        if (active) setOrders(Array.isArray(savedOrders) ? savedOrders : []);
      })
      .catch((error) => {
        if (active) setOrdersError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const cancelledOrders = useMemo(
    () => orders.filter((order) => order.status === "Cancelled" || order.resolution),
    [orders]
  );
  const deliveredOrders = useMemo(
    () => orders.filter((order) => order.status === "Delivered"),
    [orders]
  );
  const paymentPendingOrders = useMemo(
    () => orders.filter((order) => order.resolution === "refund" && order.refundStatus === "pending"),
    [orders]
  );
  const incomingOrders = useMemo(
    () => orders.filter((order) => !cancelledOrders.includes(order) && order.status !== "Delivered"),
    [orders, cancelledOrders]
  );
  const content = section === "orders"
    ? orders
    : section === "incoming" ? incomingOrders
      : section === "cancelled" ? cancelledOrders
        : section === "delivered" ? deliveredOrders
          : section === "payment-pending" ? paymentPendingOrders : incomingOrders;

  const handleLogout = async () => {
    if (await logout()) navigate("/");
  };

  const markOrderAsDelivered = async (order) => {
    setOrderActionError("");
    setMarkingDeliveredId(order.id);
    try {
      const result = await apiRequest(`/api/admin/orders/${encodeURIComponent(order.id)}/delivery`, {
        method: "POST",
      });
      if (!result.deliveredAt) throw new Error("The delivery time was not returned by the server.");
      setOrders((current) => current.map((item) => item.id === order.id
        ? { ...item, status: "Delivered", deliveredAt: result.deliveredAt }
        : item));
    } catch (error) {
      setOrderActionError(error.message);
    } finally {
      setMarkingDeliveredId("");
    }
  };

  const cancelOrder = async (order) => {
    const refundNote = order.paymentMethod === "upi" && order.paymentStatus === "Successful (demo)"
      ? " A demo refund will be marked pending."
      : "";
    if (!window.confirm(`Cancel order ${order.id}? This cannot be undone.${refundNote}`)) return;

    setOrderActionError("");
    setCancellingOrderId(order.id);
    try {
      const result = await apiRequest(`/api/admin/orders/${encodeURIComponent(order.id)}/cancel`, {
        method: "POST",
      });
      if (!result.order?.id) throw new Error("The cancelled order was not returned by the server.");
      setOrders((current) => current.map((item) => item.id === order.id ? result.order : item));
    } catch (error) {
      setOrderActionError(error.message);
    } finally {
      setCancellingOrderId("");
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setPasswordError("");
    setPasswordMessage("");
    if (password.newPassword !== password.confirmPassword) {
      setPasswordError("The new passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      await apiRequest("/api/admin/password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: password.currentPassword,
          newPassword: password.newPassword,
        }),
      });
      setPassword({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordMessage("Your password has been changed.");
    } catch (error) {
      setPasswordError(error.message);
    } finally {
      setSavingPassword(false);
    }
  };

  const handleAdminAccountSwitch = async (event) => {
    event.preventDefault();
    setSwitchAccountError("");
    setSwitchingAccount(true);
    try {
      await adminLogin(switchEmail.trim(), switchPassword);
      setSwitchEmail("");
      setSwitchPassword("");
      setSection("overview");
    } catch (error) {
      setSwitchAccountError(error.message);
    } finally {
      setSwitchingAccount(false);
    }
  };

  if (!user || user.role !== "admin") {
    return <main className="admin-denied"><h1>Admin access is not enabled</h1><p>You are signed in, but this account does not have the administrator role yet. Update its role in the database, then sign out and sign back in to open the dashboard.</p>{user?.email && <p className="admin-denied-account">Signed-in email: <strong>{user.email}</strong></p>}<Link to="/">Return to the store</Link></main>;
  }

  return (
    <main className="admin-dashboard">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand" aria-label="Gur Company home">
          <img src={logo} alt="The Gur Company" />
          <span>Gur Company<small>STORE ADMIN</small></span>
        </Link>
        <nav className="admin-nav" aria-label="Dashboard sections">
          <button className={section === "overview" ? "is-active" : ""} onClick={() => setSection("overview")}>
            <span aria-hidden="true">⌂</span> Overview
          </button>
          <button className={section === "orders" ? "is-active" : ""} onClick={() => setSection("orders")}>
            <span aria-hidden="true">▤</span> Orders <b>{orders.length}</b>
          </button>
          <button className={section === "incoming" ? "is-active" : ""} onClick={() => setSection("incoming")}>
            <span aria-hidden="true">◷</span> Incoming orders <b>{incomingOrders.length}</b>
          </button>
          <button className={section === "cancelled" ? "is-active" : ""} onClick={() => setSection("cancelled")}>
            <span aria-hidden="true">↩</span> Cancelled orders <b>{cancelledOrders.length}</b>
          </button>
          <button className={section === "payment-pending" ? "is-active" : ""} onClick={() => setSection("payment-pending")}>
            <span aria-hidden="true">₹</span> Payment pending <b>{paymentPendingOrders.length}</b>
          </button>
          <button className={section === "delivered" ? "is-active" : ""} onClick={() => setSection("delivered")}>
            <span aria-hidden="true">✓</span> Delivered orders <b>{deliveredOrders.length}</b>
          </button>
          <button className={section === "products" ? "is-active" : ""} onClick={() => setSection("products")}>
            <span aria-hidden="true">▧</span> Products
          </button>
          <button className={section === "password" ? "is-active" : ""} onClick={() => setSection("password")}>
            <span aria-hidden="true">⌑</span> Account settings
          </button>
        </nav>
        <div className="admin-sidebar-bottom">
          <button
            type="button"
            className="admin-user-chip"
            aria-label="Switch dashboard account"
            title="Switch dashboard account"
            onClick={() => setSection("account-switch")}
          >
            <span className="admin-user-avatar">{user.name?.[0]?.toUpperCase() || "A"}</span>
            <span className="admin-user-details"><strong>{user.name}</strong><small>{user.email}</small></span>
            <span className="admin-user-open" aria-hidden="true">›</span>
          </button>
          <button className="admin-signout" onClick={handleLogout}><span aria-hidden="true">↪</span> Sign out</button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div><span className="admin-muted">STORE MANAGEMENT</span><h1>{section === "password" ? "Account settings" : section === "account-switch" ? "Switch dashboard account" : section === "cancelled" ? "Cancelled orders" : section === "payment-pending" ? "Payment pending" : section === "delivered" ? "Delivered orders" : section === "orders" ? "Orders" : section === "incoming" ? "Incoming orders" : section === "products" ? "Manage products" : "Dashboard overview"}</h1></div>
          <span className="admin-welcome">Welcome, {user.name}</span>
        </header>

        {section === "password" ? (
          <section className="admin-password-card">
            <span className="admin-section-kicker">ACCOUNT SECURITY</span>
            <h2>Update your password</h2>
            <p>Enter your current password, then choose a new password with at least 8 characters.</p>
            <form onSubmit={handlePasswordChange}>
              <label htmlFor="admin-current-password">Current password</label>
              <PasswordInput id="admin-current-password" autoComplete="current-password" value={password.currentPassword} onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })} required />
              <label htmlFor="admin-new-password">New password</label>
              <PasswordInput id="admin-new-password" autoComplete="new-password" minLength={8} value={password.newPassword} onChange={(event) => setPassword({ ...password, newPassword: event.target.value })} required />
              <label htmlFor="admin-confirm-password">Confirm new password</label>
              <PasswordInput id="admin-confirm-password" autoComplete="new-password" minLength={8} value={password.confirmPassword} onChange={(event) => setPassword({ ...password, confirmPassword: event.target.value })} required />
              {passwordError && <p className="admin-form-message is-error" role="alert">{passwordError}</p>}
              {passwordMessage && <p className="admin-form-message" role="status">{passwordMessage}</p>}
              <button type="submit" disabled={savingPassword}>{savingPassword ? "Saving..." : "Change password"}</button>
            </form>
          </section>
        ) : section === "account-switch" ? (
          <section className="admin-password-card admin-account-switch-card">
            <span className="admin-section-kicker">DASHBOARD ACCOUNT</span>
            <h2>Sign in to another account</h2>
            <p>Use an existing administrator account to switch dashboards. Customer accounts cannot access Store Dashboard.</p>
            <form onSubmit={handleAdminAccountSwitch}>
              <label htmlFor="admin-switch-email">Email address</label>
              <input id="admin-switch-email" type="email" value={switchEmail} onChange={(event) => setSwitchEmail(event.target.value)} autoComplete="username" maxLength={254} required />
              <label htmlFor="admin-switch-password">Password</label>
              <PasswordInput id="admin-switch-password" autoComplete="current-password" value={switchPassword} onChange={(event) => setSwitchPassword(event.target.value)} required />
              {switchAccountError && <p className="admin-form-message is-error" role="alert">{switchAccountError}</p>}
              <button type="submit" disabled={switchingAccount}>{switchingAccount ? "Signing in..." : "Sign in to another account"}</button>
            </form>
          </section>
        ) : section === "products" ? (
          <ProductManagement />
        ) : (
          <>
            {section === "overview" && (
              <div className="admin-stats">
                <article><span>Incoming orders</span><strong>{incomingOrders.length}</strong><small>Orders awaiting fulfilment</small></article>
                <article><span>Cancelled / requests</span><strong>{cancelledOrders.length}</strong><small>Cancellation or resolution requests</small></article>
                <article><span>Order value</span><strong>{money(orders.reduce((sum, order) => sum + Number(order.total || 0), 0))}</strong><small>Across all recorded orders</small></article>
              </div>
            )}
            <div className="admin-list-heading">
              <div><span className="admin-section-kicker">{section === "orders" ? "ALL ORDERS" : section === "cancelled" ? "ORDER REQUESTS" : section === "payment-pending" ? "REFUND TRACKING" : section === "delivered" ? "COMPLETED ORDERS" : "RECENT ACTIVITY"}</span><h2>{section === "orders" ? "All orders" : section === "cancelled" ? "Cancelled orders" : section === "payment-pending" ? "Pending refund payments" : section === "delivered" ? "Delivered orders" : section === "incoming" ? "Orders to fulfil" : "Latest incoming orders"}</h2></div>
              {section === "overview" && <button type="button" onClick={() => setSection("orders")}>View all orders <span aria-hidden="true">→</span></button>}
            </div>
            {orderActionError && <p className="admin-state is-error" role="alert">{orderActionError}</p>}
            {loading ? <p className="admin-state" role="status">Loading orders...</p>
              : ordersError ? <p className="admin-state is-error" role="alert">{ordersError}</p>
                : content.length === 0 ? <p className="admin-state">{section === "orders" ? "No orders yet." : section === "payment-pending" ? "No refund payments are pending." : `No ${section === "cancelled" ? "cancelled orders" : section === "delivered" ? "delivered orders" : "incoming orders"} yet.`}</p>
                  : <div className="admin-order-list">{(section === "overview" ? incomingOrders.slice(0, 5) : content).map((order) => <OrderCard
                    key={order.id}
                    order={order}
                    builtInProducts={builtInProducts}
                    cancelled={cancelledOrders.includes(order)}
                    pendingPayment={section === "payment-pending"}
                    onCancelOrder={cancelOrder}
                    cancellingOrder={cancellingOrderId === order.id}
                    onMarkDelivered={markOrderAsDelivered}
                    markingDelivered={markingDeliveredId === order.id}
                  />)}</div>}
          </>
        )}
      </section>
    </main>
  );
}
