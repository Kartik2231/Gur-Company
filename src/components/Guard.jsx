import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Guard({ children }) {
  const { user, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <main className="account-page account-auth-page"><section className="account-card"><p role="status">Checking your account...</p></section></main>;
  }

  return user ? children : <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
}
