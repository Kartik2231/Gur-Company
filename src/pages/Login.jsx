import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";

export default function Login() {
  const location = useLocation();
  const isAccountSwitch = Boolean(location.state?.switchAccount);
  const [email, setEmail] = useState(() => location.state?.email || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, authLoading, authError } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(location.state?.from || "/profile", { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="account-page account-auth-page">
      <section className="account-card">
        <span className="account-eyebrow">WELCOME TO FIELD TO FAMILY</span>
        <h1>{isAccountSwitch ? "Sign in to another account" : "Login to your account"}</h1>
        <p>{isAccountSwitch ? "Enter the email and password for the account you want to use." : "Sign in to save favourites, manage your cart and view your profile."}</p>
        <form onSubmit={submit}>
          <label htmlFor="login-email">Email address</label>
          <input id="login-email" type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="Enter your email" autoComplete="email" required />
          <label htmlFor="login-password">Password</label>
          <PasswordInput id="login-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Enter your password" autoComplete="current-password" required />
          {(error || authError) && <small className="account-error" role="alert">{error || authError}</small>}
          <button type="submit" className="account-primary" disabled={isSubmitting || authLoading}>
            {isSubmitting ? "Signing in..." : "Login"}
          </button>
        </form>
        <small className="account-note">New to The Gur Company? <Link to="/register" state={{ ...location.state, email }}>Create an account</Link></small>
        <small className="account-note"><Link to="/admin/login">Admin sign in</Link></small>
        <Link to="/">← Continue shopping</Link>
      </section>
    </main>
  );
}
