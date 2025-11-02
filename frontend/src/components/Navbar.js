import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom"; 

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation(); 
  const user = JSON.parse(localStorage.getItem("user"));

  const isHomePage = location.pathname === '/' || location.pathname === '/home';
  const isAdminPage = location.pathname === '/admin';
  const isAdmin = user && user.role === 'admin';

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("storage"));
    navigate("/login");
  };

  return (
    <nav
      style={{
        backgroundColor: "#111827", // dark navy tone
        padding: "12px 20px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        color: "white",
        boxShadow: "0 2px 6px rgba(0,0,0,0.5)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <h3 style={{ margin: 0, fontWeight: "600" }}>🔍 Lost & Found Portal</h3>
        
        {/* Home Link (Visible when not on home) */}
        {!isHomePage && (
          <Link to="/" style={{ color: "#e5e7eb", textDecoration: "none" }}>
            Home
          </Link>
        )}
        
        {/* Admin Dashboard Link (Only visible to admins when not already on the Admin page) */}
        {isAdmin && !isAdminPage && (
          <Link to="/admin" style={{ color: "#ffcc00", textDecoration: "none", fontWeight: 'bold' }}>
            Admin Dashboard
          </Link>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {user && <span style={{ color: "#9ca3af" }}>👋 {user.name}</span>}
        
        {/* 🔥 NEW LINK: Change Password (Visible to all logged-in users) */}
        <Link 
            to="/change-password" 
            style={{ 
                color: "#60a5fa", 
                textDecoration: "none", 
                fontWeight: '600',
                transition: 'color 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.color = '#3b82f6'}
            onMouseOut={(e) => e.currentTarget.style.color = '#60a5fa'}
        >
            ⚙️ Change Password
        </Link>
        
        <button
          onClick={handleLogout}
          style={{
            background: "#ef4444",
            color: "white",
            border: "none",
            padding: "8px 14px",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "600",
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;