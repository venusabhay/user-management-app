import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Backend API URL from environment variable
const API_URL = import.meta.env.VITE_API_URL;

export default function Register() {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", role: "user" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("Processing...");

    try {
      const res = await fetch(`${API_URL}/api/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (res.status === 201) {
        setMessage(`✅ Registered Successfully! Role: ${data.role}`);
        setTimeout(() => navigate("/login"), 1000); // redirect after 1 sec
      } else {
        setMessage("❌ " + data.message);
      }
    } catch {
      setMessage("Server Error");
    }
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h2 style={{ textAlign: "center", marginBottom: "20px" }}>Register</h2>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column" }}>
          <input name="firstName" placeholder="First Name" onChange={handleChange} style={inputStyle} />
          <input name="lastName" placeholder="Last Name" onChange={handleChange} style={inputStyle} />
          <input name="email" placeholder="Email" onChange={handleChange} style={inputStyle} />
          <input name="password" type="password" placeholder="Password" onChange={handleChange} style={inputStyle} />
          <select name="role" value={form.role} onChange={handleChange} style={inputStyle}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <button type="submit" style={buttonStyle}>Register</button>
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