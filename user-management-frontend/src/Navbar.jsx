import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  let role = null;

  if (token) {
    try {
      const decoded = JSON.parse(atob(token.split(".")[1]));
      role = decoded.role;
    } catch (err) {
      console.error("Invalid token");
    }
  }

  const handleLogout = async () => {
    // ✅ Remove access token
    localStorage.removeItem("token");

    // ✅ Ask backend to clear refresh cookie
    try {
      await fetch("http://localhost:5000/api/users/logout", {
        method: "POST",
        credentials: "include", // send cookies
      });
    } catch (err) {
      console.error("Logout error:", err);
    }

    // ✅ Redirect to login page
    navigate("/login");
  };

  return (
    <nav
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 20px",
        backgroundColor: "#333",
        color: "white",
      }}
    >
      <h1>User Management</h1>

      <div>
        {!token && <Link to="/register" style={linkStyle}>Register</Link>}
        {!token && <Link to="/login" style={linkStyle}>Login</Link>}

        {token && <Link to="/dashboard" style={linkStyle}>Dashboard</Link>}

        {/* ✅ Only admin can see Admin panel */}
        {token && role === "admin" && (
          <Link to="/admin" style={linkStyle}>Admin Panel</Link>
        )}

        {token && (
          <button onClick={handleLogout} style={logoutStyle}>
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}

const linkStyle = {
  color: "white",
  textDecoration: "none",
  marginLeft: "15px",
};

const logoutStyle = {
  marginLeft: "15px",
  padding: "5px 10px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  backgroundColor: "#f44336",
  color: "white",
};