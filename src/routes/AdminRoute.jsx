// src/routes/AdminRoute.jsx

import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// AdminRoute wraps a page component. Only lets "admin" role users through.
// Regular logged-in students get redirected to Home, not to Login,
// since they ARE logged in — they just don't have permission.
export default function AdminRoute({ children }) {
  const { currentUser, role } = useAuth();

  // Not logged in at all -> send to Login
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Logged in, but not an admin -> send to Home
  if (role !== "admin") {
    return <Navigate to="/" replace />;
  }

  // Logged in AND admin -> render the actual page
  return children;
}