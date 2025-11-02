import React, { useState } from "react";
import { Link } from "react-router-dom"; 

// 🔥 Step 1: Get the API Base URL from the environment variable
const API_BASE_URL = process.env.REACT_APP_API_URL;

function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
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
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok && data.token) {
        // Successful Login
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user)); 
        setMessage("✅ Login successful! Redirecting...");
        
        // Dispatch storage event and use full page reload for robust redirection
        window.dispatchEvent(new Event("storage"));
        
        setTimeout(() => {
          if (data.user.role === 'admin') {
            window.location.href = "/admin"; 
          } else {
            window.location.href = "/"; 
          }
        }, 800);
        
      } else {
        setMessage(data.message || "Invalid credentials");
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
      setMessage("⚠️ Server error. Try again.");
    }
  };

  return (
    <div style={styles.background}>
      <div style={styles.card}>
        <h2 style={styles.title}>🎓 Student Portal Login</h2>

        <form onSubmit={handleSubmit} className="auth-form">
          <input
            type="email"
            name="email"
            placeholder="Student Email"
            value={formData.email}
            onChange={handleChange}
            required
            className="auth-input"
            style={styles.input}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
            className="auth-input"
            style={styles.input}
          />
          <button type="submit" className="auth-button" style={styles.button} disabled={loading}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            {loading ? "Logging In..." : "Log In"}
          </button>
        </form>

        {message && (
          <p style={styles.message} className={`${message.startsWith('⚠️') ? 'text-danger' : 'text-success'}`}>
            {message}
          </p>
        )}

        {/* --- FOOTER LINKS --- */}
        <p style={{ ...styles.footerLink, marginTop: 20 }}>
          Don’t have an account?{" "}
          <Link to="/signup" style={styles.accentLink}>
            Sign up
          </Link>
          
          <span style={{color: '#94a3b8', margin: '0 8px'}}> | </span>
          
          {/* Admin Login Link */}
          <Link to="/admin-login" style={styles.adminAccentLink}>
            🔑 Admin Login
          </Link>
        </p>
      </div>
    </div>
  );
}

// Reusable Styles 
const styles = {
    background: {
        background: "linear-gradient(135deg, #0f172a, #1e293b, #334155)",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "#fff",
        padding: '20px',
    },
    card: {
        background: "#1e293b",
        padding: "40px 35px",
        borderRadius: "12px",
        width: "360px",
        boxShadow: "0 10px 25px rgba(0,0,0,0.6)",
        color: "#fff",
    },
    title: { 
        textAlign: "center", 
        marginBottom: 20, 
        color: '#60a5fa', 
        fontSize: '2rem' 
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
        background: "linear-gradient(90deg,#60a5fa,#3b82f6)",
        color: "white",
        border: "none",
        borderRadius: "8px",
        fontWeight: "bold",
        cursor: "pointer",
        transition: "0.3s",
        marginTop: '5px',
    },
    footerLink: {
        textAlign: "center", 
        marginTop: 20, 
        color: '#94a3b8',
        fontSize: '0.95rem'
    },
    accentLink: { // Standard Signup link style
        color: "#60a5fa", 
        textDecoration: "none",
        fontWeight: '600'
    },
    adminAccentLink: { // Admin Login link style
        color: "#ffcc00", 
        textDecoration: "none",
        fontWeight: '600'
    },
    message: {
        textAlign: "center", 
        marginTop: 15,
        fontWeight: '500'
    }
};

export default Login;
