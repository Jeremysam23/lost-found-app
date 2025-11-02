import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

// 🔥 Step 1: Get the API Base URL from the environment variable
const API_BASE_URL = process.env.REACT_APP_API_URL;

function AdminSetup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    key: "", 
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      // 🔥 Step 2: Use the API_BASE_URL variable in the fetch call
      const res = await fetch(`${API_BASE_URL}/api/auth/setup-admin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok && data.token) {
        // Log in the new admin user automatically
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setMessage("🎉 Admin account created! Redirecting to dashboard...");
        setTimeout(() => {
          navigate("/admin"); 
        }, 1000);
      } else {
        setMessage(`⚠️ Error: ${data.message || "Admin setup failed."}`);
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
      setMessage("⚠️ Network error. Could not connect to the server.");
    }
  };

  return (
    <div style={styles.background}>
      <div style={styles.card}>
        <h2 style={styles.title}>🔑 Initial Admin Setup</h2>
        <p style={{ textAlign: "center", marginBottom: 20, color: '#aaa' }}>
            Only use this page once with the secret key.
        </p>

        <form onSubmit={handleSubmit}>
          {/* Secret Key Input */}
          <input
            type="password"
            name="key"
            placeholder="Secret Setup Key"
            value={formData.key}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="text"
            name="name"
            placeholder="Admin Name"
            value={formData.name}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="email"
            name="email"
            placeholder="Admin Email"
            value={formData.email}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="password"
            name="password"
            placeholder="Admin Password"
            value={formData.password}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? "Creating..." : "Create Admin Account"}
          </button>
        </form>

        {message && (
          <p style={{ color: message.startsWith("⚠️") ? "#ff8080" : "#00aaff", textAlign: "center", marginTop: 15 }}>
            {message}
          </p>
        )}
        
        <p style={{ textAlign: "center", marginTop: 20 }}>
          <Link to="/login" style={{ color: "#00aaff", textDecoration: "none" }}>
            Return to Login
          </Link>
        </p>
      </div>
    </div>
  );
}

// Reusing your existing styles for consistency
const styles = {
    background: {
        background: "linear-gradient(135deg, #0f172a, #1e293b, #334155)",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "#fff",
    },
    card: {
        animation: 'fadeInUp 0.6s ease-out',
        background: "#1e293b",
        padding: "40px 35px",
        borderRadius: "12px",
        width: "400px",
        boxShadow: "0 10px 25px rgba(0,0,0,0.6)",
        color: "#fff",
    },
    title: { 
        textAlign: "center", 
        marginBottom: 10, 
        color: '#ffcc00', 
        fontSize: '1.8rem' 
    },
    input: {
        width: "100%",
        padding: "12px",
        marginBottom: "15px",
        borderRadius: "8px",
        border: "1px solid #475569",
        background: "#334155",
        color: "#e2e8f0",
        outline: 'none',
        transition: 'border-color 0.2s',
    },
    button: {
        width: "100%",
        padding: "12px",
        background: "linear-gradient(90deg,#ffcc00,#ff9900)",
        color: "#1e1e1e",
        border: "none",
        borderRadius: "8px",
        fontWeight: "bold",
        cursor: "pointer",
        transition: "0.3s",
        marginTop: '5px',
    },
    footerLink: {
        margin: '10px 0 0 0',
        textAlign: 'center',
        color: '#94a3b8',
        fontSize: '0.95rem'
    },
    accentLink: {
        color: '#00aaff',
        textDecoration: 'none',
        fontWeight: '600'
    },
    message: {
        textAlign: "center", 
        marginTop: 15,
        fontWeight: '500'
    }
};

export default AdminSetup;
