// src/routes/ProtectedRoute.jsx

import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// ProtectedRoute wraps a page component. If the user isn't logged in,
// it redirects them to /login instead of rendering the page.
export default function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();

  // No user logged in -> redirect to Login
  // "replace" means this redirect doesn't get added to browser history,
  // so clicking "Back" won't send them right back to the protected page
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // User is logged in -> render the actual page
  return children;
}