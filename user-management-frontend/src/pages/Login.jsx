import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("Processing...");

    try {
      const res = await fetch(`${API_URL}/api/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.status === 200) {
        // Save token
        localStorage.setItem("token", data.token);

        // Optional: decode JWT to get role
        // const decoded = jwt_decode(data.token);
        // console.log("Logged in role:", decoded.role);

        setMessage("✅ Login Successful!");
        setTimeout(() => navigate("/dashboard"), 500);
      } else {
        setMessage("❌ " + (data.message || "Login failed"));
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Server Error");
    }
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h2 style={{ textAlign: "center", marginBottom: "20px" }}>Login</h2>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column" }}>
          <input name="email" type="email" placeholder="Email" onChange={handleChange} style={inputStyle} />
          <input name="password" type="password" placeholder="Password" onChange={handleChange} style={inputStyle} />
          <button type="submit" style={buttonStyle}>Login</button>
        </form>
        {message && (
          <p style={{ marginTop: "15px", textAlign: "center", color: message.includes("Success") ? "green" : "red" }}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

// Styles
const containerStyle = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  height: "100vh",
  padding: "20px",
  backgroundColor: "#f0f2f5",
};

const cardStyle = {
  width: "300px",
  padding: "30px",
  borderRadius: "8px",
  boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
  backgroundColor: "white",
};

const inputStyle = {
  padding: "10px",
  marginBottom: "15px",
  borderRadius: "4px",
  border: "1px solid #ccc",
};

const buttonStyle = {
  padding: "10px",
  backgroundColor: "#4CAF50",
  color: "white",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
};