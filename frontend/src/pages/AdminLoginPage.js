import React, { useState } from "react";
import { Link } from "react-router-dom"; // Removed useNavigate import

// 🔥 Step 1: Get the API Base URL from the environment variable
const API_BASE_URL = process.env.REACT_APP_API_URL;

function AdminLoginPage() {
  // Removed const navigate = useNavigate();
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
        if (data.user.role === 'admin') {
            // CRITICAL: Only allow admin role access from this page
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
            setMessage("✅ Admin Login successful! Redirecting...");
            
            // Dispatch storage event and use full page reload for robust redirection
            window.dispatchEvent(new Event("storage"));
            
            setTimeout(() => {
                // 🔥 FIX: Guaranteed redirection using page refresh
                window.location.href = "/admin"; 
            }, 800);
        } else {
            // Block non-admin users
            setMessage("⚠️ Access Denied. User account detected.");
            // Do not store token for security if they used the wrong page
        }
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
        <h2 style={{ ...styles.title, color: '#ffcc00' }}>🔑 Admin Portal Login</h2>

        <form onSubmit={handleSubmit} className="auth-form">
          <input
            type="email"
            name="email"
            placeholder="Admin Email"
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
            {loading ? "Logging In..." : "Log In as Admin"}
          </button>
        </form>

        {message && (
          <p style={styles.message} className={`${message.startsWith('⚠️') ? 'text-danger' : 'text-success'}`}>
            {message}
          </p>
        )}

        <p style={{...styles.footerLink, marginTop: 25}}>
          <Link to="/login" style={{...styles.accentLink, color: '#ffcc00'}}>
            ← Return to Student Login
          </Link>
        </p>
        
        {/* Admin Setup Link */}
        <p style={styles.footerLink}>
          Need to create the first admin?{" "}
          <Link to="/admin-setup" style={{ color: "#00aaff", textDecoration: "none", fontWeight: '600' }}>
            Setup Here
          </Link>
        </p>
      </div>
    </div>
  );
}

// Reusable Styles (Copied from previous step for consistency)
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
        animation: 'fadeInUp 0.6s ease-out',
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
        transition: 'border-color 0.3s, box-shadow 0.3s',
    },
    button: {
        width: "100%",
        padding: "12px",
        background: "linear-gradient(90deg,#ffcc00,#ff9900)", // Admin button color
        color: "#1e293b",
        border: "none",
        borderRadius: "8px",
        fontWeight: "bold",
        cursor: "pointer",
        transition: '0.3s transform, 0.3s background',
        marginTop: '5px',
        boxShadow: '0 4px 10px rgba(255, 204, 0, 0.4)',
    },
    footerLink: {
        textAlign: "center", 
        marginTop: 20, 
        color: '#94a3b8',
        fontSize: '0.95rem'
    },
    accentLink: {
        color: "#60a5fa", 
        textDecoration: "none",
        fontWeight: '600'
    },
    message: {
        textAlign: "center", 
        marginTop: 15,
        fontWeight: '500'
    },
    keyframes: `
      @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `
};

// Add global styles and keyframes
const GlobalStyles = () => (
    <style dangerouslySetInnerHTML={{ __html: `
        ${styles.keyframes}
        .auth-input:focus {
            border-color: #ffcc00;
            box-shadow: 0 0 8px rgba(255, 204, 0, 0.5);
        }
        .auth-button:hover {
            box-shadow: 0 6px 15px rgba(255, 204, 0, 0.6);
        }
        .link-accent:hover {
            color: #d8b400 !important;
        }
    `}} />
);

// We need a wrapper to apply the global styles
function AdminLoginPageWrapper() {
    return (
        <>
            <GlobalStyles />
            <AdminLoginPage />
        </>
    );
}

export default AdminLoginPageWrapper;
