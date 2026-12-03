import React, { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import "./App.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { Guard } from "./components/Guard";
import { ProductProvider } from "./context/ProductContext";

const Home = lazy(() => import("./pages/Home"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const OurStory = lazy(() => import("./pages/OurStory"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/Blog").then(({ BlogPost: Component }) => ({ default: Component })));
const GurLife = lazy(() => import("./pages/gurlife"));
const Login = lazy(() => import("./pages/Login"));
const Customers = lazy(() => import("./pages/Customers"));
const Shop = lazy(() => import("./pages/Shop"));
const Recipes = lazy(() => import("./pages/Recipes"));
const WishlistPage = lazy(() => import("./pages/AccountPages").then(({ WishlistPage: Component }) => ({ default: Component })));
const CartPage = lazy(() => import("./pages/AccountPages").then(({ CartPage: Component }) => ({ default: Component })));
const ProfilePage = lazy(() => import("./pages/AccountPages").then(({ ProfilePage: Component }) => ({ default: Component })));
const ProductPage = lazy(() => import("./pages/ProductPages").then(({ ProductPage: Component }) => ({ default: Component })));
const CheckoutPage = lazy(() => import("./pages/ProductPages").then(({ CheckoutPage: Component }) => ({ default: Component })));
const GiftSet = lazy(() => import("./pages/GiftSet"));
const SearchResults = lazy(() => import("./pages/SearchResults"));
const OrdersPage = lazy(() => import("./pages/Orders").then(({ OrdersPage: Component }) => ({ default: Component })));
const CancelledOrdersPage = lazy(() => import("./pages/Orders").then(({ CancelledOrdersPage: Component }) => ({ default: Component })));
const CancelledOrderDetailsPage = lazy(() => import("./pages/Orders").then(({ CancelledOrderDetailsPage: Component }) => ({ default: Component })));
const OrderDetailsPage = lazy(() => import("./pages/Orders").then(({ OrderDetailsPage: Component }) => ({ default: Component })));
const OrderCancellationPage = lazy(() => import("./pages/Orders").then(({ OrderCancellationPage: Component }) => ({ default: Component })));
const Register = lazy(() => import("./pages/Register"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsAndConditions = lazy(() => import("./pages/TermsAndConditions"));

function CartToast() {
  const { toast, authError } = useAuth();
  if (!toast && !authError) return null;
  if (authError) return <div className="cart-toast is-warning" role="alert" aria-live="assertive"><span>!</span>{authError}</div>;
  const toastClass = toast.type === "warning" ? "is-warning" : toast.type === "removed" ? "is-removed" : "";
  const icon = toast.type === "warning" ? "!" : toast.type === "removed" ? "−" : "✓";
  const role = toast.type === "warning" ? "alert" : "status";
  return <div className={`cart-toast ${toastClass}`} role={role} aria-live="polite"><span>{icon}</span>{toast.message}</div>;
}

function BackToTop() {
  const [visible, setVisible] = useState(() => window.scrollY > 320);

  useEffect(() => {
    const updateVisibility = () => setVisible(window.scrollY > 320);
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  if (!visible) return null;
  return <button className="back-to-top" type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14 6-6 6 6" /></svg>
  </button>;
}

function AdminRoute({ children }) {
  const { user, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) return <main className="account-page account-auth-page"><section className="account-card"><p role="status">Checking your account...</p></section></main>;
  if (!user || user.role !== "admin") {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

function App() {
  return <BrowserRouter>
    <AuthProvider>
      <ProductProvider>
      <Header />
      <CartToast />
      <Suspense fallback={<main className="route-loading" role="status">Loading page...</main>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/checkout" element={<Guard><CheckoutPage /></Guard>} />
          <Route path="/about" element={<About />} />
          <Route path="/Contact" element={<Contact />} />
          <Route path="/GurLife" element={<GurLife />} />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/our-story" element={<OurStory />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders" element={<Guard><OrdersPage /></Guard>} />
          <Route path="/orders/cancelled" element={<Guard><CancelledOrdersPage /></Guard>} />
          <Route path="/orders/cancelled/:orderId" element={<Guard><CancelledOrderDetailsPage /></Guard>} />
          <Route path="/orders/:orderId/cancel" element={<Guard><OrderCancellationPage /></Guard>} />
          <Route path="/orders/:orderId" element={<Guard><OrderDetailsPage /></Guard>} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/GiftSet" element={<GiftSet />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        </Routes>
      </Suspense>
      <BackToTop />
      <Footer />
      </ProductProvider>
    </AuthProvider>
  </BrowserRouter>;
}
export default App;
