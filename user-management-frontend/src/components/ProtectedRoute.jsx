import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  if (!token) {
    // User not logged in
    return <Navigate to="/login" replace />;
  }

  // Decode token to get role (or fetch from backend)
  let userRole = null;
  try {
    const decoded = JSON.parse(atob(token.split(".")[1])); // simple decode
    userRole = decoded.role;
  } catch {
    return <Navigate to="/login" replace />;
  }

  // Check if user's role is allowed
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to="/dashboard" replace />; // redirect if role not allowed
  }

  return children;
}