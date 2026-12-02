import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";

export default function Register() {
  const location = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(() => location.state?.email || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, authLoading, authError } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      navigate(location.state?.from || "/profile", { replace: true });
    } catch (registrationError) {
      setError(registrationError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="account-page account-auth-page">
      <section className="account-card">
        <span className="account-eyebrow">JOIN FIELD TO FAMILY</span>
        <h1>Create your account</h1>
        <p>Create an account to save favourites and keep your order history in one place.</p>
        <form onSubmit={submit}>
          <label htmlFor="register-name">Full name</label>
          <input id="register-name" value={name} onChange={event => setName(event.target.value)} placeholder="Enter your name" autoComplete="name" maxLength={120} required />
          <label htmlFor="register-email">Email address</label>
          <input id="register-email" type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="Enter your email" autoComplete="email" maxLength={254} required />
          <label htmlFor="register-password">Password</label>
          <PasswordInput id="register-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters" autoComplete="new-password" minLength={8} maxLength={200} required />
          {(error || authError) && <small className="account-error" role="alert">{error || authError}</small>}
          <button type="submit" className="account-primary" disabled={isSubmitting || authLoading}>
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <small className="account-note">Already have an account? <Link to="/login" state={location.state}>Login</Link></small>
        <Link to="/">← Continue shopping</Link>
      </section>
    </main>
  );
}
