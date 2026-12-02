import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";
export function Guard({ children }) {
 const { user, authLoading } = useAuth();
 const location = useLocation();
 if (authLoading) return <main className="account-page account-auth-page"><section className="account-card"><p role="status">Checking your account...</p></section></main>;
 return user ? children : <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
}
export function WishlistPage() {
 const { wishlist, removeFromWishlist, addToCart } = useAuth();
 return <Guard><main className="account-page"><section className="account-wide"><span className="account-eyebrow">YOUR FAVOURITES</span><h1>My Wishlist</h1>{wishlist.length === 0 ? <p>Your wishlist is waiting for something lovely. <Link to="/GurLife">Explore Gur Life</Link></p> : <div className="account-items">{wishlist.map(p => <article className="wishlist-item" key={p.id}>{p.image && <Link className="wishlist-item-image-link" to={`/product/${p.id}`}><img className="account-item-image" src={p.image} alt={p.name} /></Link>}<div className="wishlist-item-details"><h3><Link to={`/product/${p.id}`}>{p.name}</Link></h3><p>{p.description}</p></div><div className="wishlist-item-actions"><button type="button" onClick={() => addToCart(p)}>Add to Cart</button><button type="button" className="account-remove" onClick={() => removeFromWishlist(p.id)}>Remove</button></div></article>)}</div>}</section></main></Guard>;
}
export function CartPage() {
 const { cart, removeFromCart } = useAuth(); const navigate = useNavigate();
 const [selectedLineIds, setSelectedLineIds] = useState(() => new Set(cart.map(item => item.lineId).filter(Boolean)));
 useEffect(() => {
  setSelectedLineIds(current => {
   const validIds = new Set(cart.map(item => item.lineId).filter(Boolean));
   const next = new Set([...current].filter(id => validIds.has(id)));
   validIds.forEach(id => {
    if (!current.has(id)) next.add(id);
   });
   return next.size === current.size && [...next].every(id => current.has(id)) ? current : next;
  });
 }, [cart]);
 const selectedCart = cart.filter(item => selectedLineIds.has(item.lineId));
 const total = selectedCart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);
 const toggleSelected = lineId => setSelectedLineIds(current => {
  const next = new Set(current);
  if (next.has(lineId)) next.delete(lineId);
  else next.add(lineId);
  return next;
 });
 return <Guard><main className="account-page"><section className="account-wide"><span className="account-eyebrow">READY WHEN YOU ARE</span><h1>My Cart</h1>{cart.length === 0 ? <p>Your cart is empty. <Link to="/shop">Discover our Gur products</Link></p> : <><div className="account-items">{cart.map((p, index) => <article className="cart-item" key={p.lineId || `${p.id}-${index}`}><div className="cart-item-media"><label className="cart-item-select"><input type="checkbox" checked={selectedLineIds.has(p.lineId)} onChange={() => toggleSelected(p.lineId)} aria-label={`Select ${p.name} for checkout`} /></label>{p.image && <Link className="cart-item-image-link" to={`/product/${p.id}`}><img className="account-item-image" src={p.image} alt={p.name} /></Link>}</div><div className="cart-item-details"><h3>{p.name}</h3><p>₹{p.price || 149} · Qty: {Number(p.qty) || 1}</p></div><strong>₹{(Number(p.price) || 149) * (Number(p.qty) || 1)}</strong><button type="button" className="account-remove cart-item-remove" onClick={() => removeFromCart(p.lineId)}>Remove</button></article>)}</div><div className="cart-total">Selected Subtotal <strong>₹{total}</strong></div><button type="button" className="account-primary" disabled={selectedCart.length === 0} onClick={() => navigate("/checkout", { state: { items: selectedCart } })}>Proceed to Checkout</button></>}</section></main></Guard>;
}
export function ProfilePage() {
 const { user, login, logout, authError, cart, wishlist } = useAuth();
 const navigate = useNavigate();
 const [showSwitchForm, setShowSwitchForm] = useState(false);
 const [switchEmail, setSwitchEmail] = useState("");
 const [switchPassword, setSwitchPassword] = useState("");
 const [switchError, setSwitchError] = useState("");
 const [isSwitching, setIsSwitching] = useState(false);
 const displayName = user?.name || user?.username || "Customer";
 const loginDate = user?.lastLoginAt ? new Date(user.lastLoginAt) : null;
 const hasLoginDate = loginDate && !Number.isNaN(loginDate.getTime());
 const formattedLoginDate = hasLoginDate
  ? loginDate.toLocaleString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" })
  : "Not recorded yet";

 const handleAccountSwitch = async (event) => {
  event.preventDefault();
  setSwitchError("");
  setIsSwitching(true);
  try {
   await login(switchEmail.trim(), switchPassword);
   setShowSwitchForm(false);
   setSwitchEmail("");
   setSwitchPassword("");
  } catch (error) {
   setSwitchError(error.message);
  } finally {
   setIsSwitching(false);
  }
 };

 const handleLogout = async () => {
  if (await logout()) navigate("/login", { replace: true });
 };

 return <Guard><main className="account-page account-auth-page my-account-page">
  <section className="account-card profile-card my-account-card">
   <div className="my-account-heading">
    <div className="profile-avatar">{displayName[0]?.toUpperCase()}</div>
    <span className="my-account-status"><i aria-hidden="true" /> Account active</span>
   </div>
   <span className="account-eyebrow">YOUR ACCOUNT</span>
   <h1>My Account</h1>
   <p className="my-account-intro">Your details and account activity, all in one place.</p>
   <div className="my-account-details">
    <div><span>Account name</span><strong>{displayName}</strong></div>
    <div><span>Email address</span><strong>{user?.email || "Not provided"}</strong></div>
    <div className="my-account-login-date"><span>Last login</span><strong>{formattedLoginDate}</strong>{!hasLoginDate && <small>Your next sign-in will be recorded here.</small>}</div>
   </div>
   <div className="profile-stats">
    <span><b>{wishlist.length}</b> Wishlist items</span>
    <span><b>{cart.length}</b> Cart items</span>
   </div>
   <div className="my-account-actions">
    <Link className="my-account-orders-link" to="/orders">View my orders <span aria-hidden="true">→</span></Link>
    <button className="my-account-switch-button" type="button" onClick={() => {
     setSwitchError("");
     setShowSwitchForm(open => !open);
    }}>
     {showSwitchForm ? "Close account sign in" : "Sign in to another account"}
    </button>
    <button className="account-primary my-account-signout" type="button" onClick={handleLogout}>Logout</button>
   </div>
   {authError && <small className="account-error" role="alert">{authError}</small>}
   {showSwitchForm && <form className="my-account-switch-form" onSubmit={handleAccountSwitch}>
    <h2>Sign in to another account</h2>
    <p>Use an existing email and password, or create a new account.</p>
    <label htmlFor="switch-account-email">Email address</label>
    <input id="switch-account-email" type="email" value={switchEmail} onChange={event => setSwitchEmail(event.target.value)} autoComplete="email" maxLength={254} required />
    <label htmlFor="switch-account-password">Password</label>
    <PasswordInput id="switch-account-password" value={switchPassword} onChange={event => setSwitchPassword(event.target.value)} autoComplete="current-password" required />
    {switchError && <small className="account-error" role="alert">{switchError}</small>}
    <button className="account-primary" type="submit" disabled={isSwitching}>
     {isSwitching ? "Signing in..." : "Sign in"}
    </button>
    <small className="account-note">New email? <Link to="/register" state={{ email: switchEmail.trim(), from: "/profile", switchAccount: true }}>Create an account</Link></small>
   </form>}
  </section>
 </main></Guard>;
}
