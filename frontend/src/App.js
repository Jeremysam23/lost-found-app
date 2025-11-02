import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ReportItem from "./pages/ReportItem";
import Signup from "./pages/Signup";
import Login from "./pages/Login";

// Import Admin components
import AdminSetup from "./pages/AdminSetup"; 
import AdminDashboard from "./pages/AdminDashboard"; 
import AdminLoginPage from "./pages/AdminLoginPage"; 
// 🔥 NEW IMPORT
import ChangePassword from "./pages/ChangePassword"; 

function App() {
    const [token, setToken] = useState(localStorage.getItem("token"));
    
    // Get user details (including role) from localStorage
    const user = JSON.parse(localStorage.getItem("user"));
    const isAdmin = user && user.role === 'admin'; 

    // Listen to token changes (like after login/logout)
    useEffect(() => {
        const handleStorage = () => setToken(localStorage.getItem("token"));
        window.addEventListener("storage", handleStorage);
        return () => window.removeEventListener("storage", handleStorage);
    }, []);

    return (
        <div style={{ minHeight: '100vh', width: '100vw', margin: 0, padding: 0, overflowX: 'hidden' }}>
            <Router>
                {token && <Navbar />}

                <Routes>
                    {/* Main User Routes (Protected) */}
                    <Route path="/" element={token ? <Home /> : <Navigate to="/login" />} />
                    <Route path="/home" element={token ? <Home /> : <Navigate to="/login" />} />
                    <Route path="/report" element={token ? <ReportItem /> : <Navigate to="/login" />} />
                    
                    {/* 🔥 NEW ROUTE: Protected by token check */}
                    <Route path="/change-password" element={token ? <ChangePassword /> : <Navigate to="/login" />} />

                    {/* Auth Routes */}
                    <Route path="/login" element={!token ? <Login /> : <Navigate to="/" />} />
                    <Route path="/signup" element={!token ? <Signup /> : <Navigate to="/" />} />
                    
                    {/* Dedicated Admin Login */}
                    <Route 
                        path="/admin-login" 
                        element={!token ? <AdminLoginPage /> : <Navigate to="/" />} 
                    />
                    
                    {/* Admin Management Routes */}
                    <Route 
                        path="/admin" 
                        element={isAdmin ? <AdminDashboard /> : <Navigate to={token ? "/" : "/login"} />} 
                    />

                    {/* Admin Setup */}
                    <Route 
                        path="/admin-setup" 
                        element={<AdminSetup />} 
                    />
                    
                    {/* Fallback Route */}
                    <Route path="*" element={<Navigate to={token ? "/" : "/login"} />} />
                </Routes>
            </Router>
        </div>
    );
}

export default App;
