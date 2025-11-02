import React, { useState } from "react";
import { Link } from "react-router-dom"; 

// 🔥 Step 1: Get the API Base URL from the environment variable
const API_BASE_URL = process.env.REACT_APP_API_URL;

function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false); // Added loading state

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // --- Validation Helpers ---
  const validateEmail = (email) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };
  
  const isPasswordStrong = (password) => {
    // Regex for: Min 8 chars, 1 uppercase, 1 number, 1 special char
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+={}|[\]\\:;"'<,>.?/])(?=.{8,})/;
    return passwordRegex.test(password);
  };
  
  const getPasswordRequirementMessage = () => {
      const p = formData.password;
      if (p.length === 0) return "";
      
      let msg = [];
      if (p.length < 8) msg.push("Minimum 8 characters");
      if (!/(?=.*[A-Z])/.test(p)) msg.push("One uppercase letter");
      if (!/(?=.*\d)/.test(p)) msg.push("One number");
      if (!/(?=.*[!@#$%^&*()_+={}|[\]\\:;"'<,>.?/])/.test(p)) msg.push("One special character");
      
      if (msg.length === 0) return "";
      return "Requires: " + msg.join(", ");
  };
  // --------------------------


  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    // 🛑 FRONTEND VALIDATION CHECKS
    if (!validateEmail(formData.email)) {
      setMessage("⚠️ Please enter a valid email address.");
      setLoading(false);
      return;
    }
    if (!isPasswordStrong(formData.password)) {
      setMessage("⚠️ Password does not meet all security requirements.");
      setLoading(false);
      return;
    }
    // ----------------------------

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/signup`, { // 🔥 USING VARIABLE
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      console.log("Signup response:", data);
      setLoading(false);

      if (res.ok && data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setMessage("🎉 Signup successful! Redirecting...");

        window.dispatchEvent(new Event("storage"));

        setTimeout(() => {
          window.location.href = "/";
        }, 800);
      } else {
        setMessage(data.message || "Signup failed");
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
      setMessage("⚠️ Server error. Try again.");
    }
  };

  const passwordMessage = getPasswordRequirementMessage();
  

  return (
    <div style={styles.background}>
      <div style={styles.card}>
        <h2 style={styles.title}>📝 Register Account</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Full name"
            value={formData.name}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
            style={styles.input}
          />

        {/* Live Password Strength Feedback */}
        {passwordMessage && (
            <p style={{
                color: '#ffcc00', 
                fontSize: '0.85rem', 
                marginBottom: '15px',
                marginTop: '-10px',
                textAlign: 'center'
            }}>
              {passwordMessage}
            </p>
        )}

          <button type="submit" style={styles.signupButton} disabled={loading || passwordMessage}>
            {loading ? "Signing Up..." : "Sign Up"}
          </button>
        </form>

        {message && (
          <p style={styles.message} className={`${message.startsWith('⚠️') ? 'text-danger' : 'text-success'}`}>
            {message}
          </p>
        )}

        <p style={styles.footerLink}>
          Already have an account?{" "}
          <Link to="/login" style={styles.accentLink}>
            Login
          </Link>
        </p>
      </div>
      
    </div>
  );
}

// Reusing styles defined previously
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
        background: "#1e293b",
        padding: "40px 35px",
        borderRadius: "12px",
        width: "360px",
        boxShadow: "0 10px 25px rgba(0,0,0,0.6)",
        color: "#fff",
        animation: 'fadeInUp 0.6s ease-out',
    },
    title: { 
        textAlign: "center", 
        marginBottom: 20, 
        color: '#34d399', 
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
    signupButton: {
        width: "100%",
        padding: "12px",
        background: "linear-gradient(90deg,#34d399,#10b981)",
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
    accentLink: { 
        color: "#34d399", 
        textDecoration: "none",
        fontWeight: '600'
    },
    message: {
        textAlign: "center", 
        marginTop: 15,
        fontWeight: '500'
    }
};

export default Signup;
