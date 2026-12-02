import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showAdminSetupHint, setShowAdminSetupHint] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { adminLogin, authLoading, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && user?.role === "admin") {
      navigate("/admin", { replace: true });
    }
  }, [authLoading, navigate, user]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setShowAdminSetupHint(false);
    setIsSubmitting(true);
    try {
      await adminLogin(email.trim(), password);
      navigate("/admin", { replace: true });
    } catch (loginError) {
      const isUnauthorized = loginError.status === 401;
      setShowAdminSetupHint(isUnauthorized);
      setError(isUnauthorized
        ? "Invalid email or password, or this account does not have administrator access."
        : loginError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="account-page account-auth-page">
      <section className="account-card">
        <span className="account-eyebrow">STORE ADMIN</span>
        <h1>Admin sign in</h1>
        <p>Sign in with an administrator account to manage the store.</p>
        <form onSubmit={submit}>
          <label htmlFor="admin-login-email">Email address</label>
          <input
            id="admin-login-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your admin email"
            autoComplete="username"
            required
          />
          <label htmlFor="admin-login-password">Password</label>
          <PasswordInput
            id="admin-login-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />
          {error && <small className="account-error" role="alert">{error}</small>}
          {showAdminSetupHint && <small className="account-note admin-login-help">
            New accounts start as customers. To use the dashboard, this account must have the <code>admin</code> role in the same database used by this deployment. Then sign in with the password you registered.
          </small>}
          <button type="submit" className="account-primary" disabled={isSubmitting || authLoading}>
            {isSubmitting ? "Signing in..." : "Sign in to dashboard"}
          </button>
        </form>
        <small className="account-note">Customer? <Link to="/login">Sign in to your account</Link></small>
        <Link to="/">← Return to the store</Link>
      </section>
    </main>
  );
}
