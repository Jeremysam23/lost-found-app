import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

// 🔥 Step 1: Get the API Base URL from the environment variable
const API_BASE_URL = process.env.REACT_APP_API_URL;
const API_URL = `${API_BASE_URL}/api/admin`; // Base for fetching/management
const AUTH_URL = `${API_BASE_URL}/api/auth`; // Base for sign-up

function AdminDashboard() {
    const navigate = useNavigate();
    const [items, setItems] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('items');

    // State for Modals
    const [showAddUserModal, setShowAddUserModal] = useState(false);
    const [editItem, setEditItem] = useState(null); // Holds item being edited
    const [editUser, setEditUser] = useState(null); // Holds user being edited
    
    // --- UTILITY FUNCTION FOR AUTHENTICATED FETCH ---
    const authenticatedFetch = useCallback(async (url, options = {}) => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return { ok: false, data: { message: "Token Missing" } };
        }

        const headers = {
            ...options.headers,
            'Authorization': `Bearer ${token}`,
        };

        const response = await fetch(url, { ...options, headers });

        if (response.status === 403 || response.status === 401) {
            setError("Access Denied. You are not authorized as an admin.");
            setLoading(false);
            return { ok: false, data: { message: "Unauthorized" } };
        }
        
        return { ok: response.ok, data: await response.json() };
    }, [navigate]);

    
    // --- DATA FETCHING (Now wrapped with useCallback) ---
    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        
        // 🔥 All API calls now correctly use the dynamic API_URL/AUTH_URL
        const itemRes = await authenticatedFetch(`${API_URL}/items`);
        if (itemRes && itemRes.ok) setItems(itemRes.data);
        
        const userRes = await authenticatedFetch(`${API_URL}/users`);
        if (userRes && userRes.ok) setUsers(userRes.data);
        
        setLoading(false);
    }, [authenticatedFetch]); 

    useEffect(() => {
        fetchData();
    }, [fetchData]);


    // --- ACTION HANDLERS ---
    
    // 1. Delete Item
    const handleDeleteItem = async (itemId) => {
        if (!window.confirm("Are you sure you want to delete this item?")) return;
        const res = await authenticatedFetch(`${API_URL}/items/${itemId}`, { method: 'DELETE' });
        if (res && res.ok) {
            alert("Item Deleted!");
            setItems(items.filter(item => item._id !== itemId));
        } else if (res) {
            alert(`Error: ${res.data.message}`);
        }
    };
    
    // 2. Delete User
    const handleDeleteUser = async (userId) => {
        if (!window.confirm("Are you sure you want to delete this user?")) return;
        const res = await authenticatedFetch(`${API_URL}/users/${userId}`, { method: 'DELETE' });
        if (res && res.ok) {
            alert("User Deleted!");
            fetchData();
        } else if (res) {
            alert(`Error: ${res.data.message}`);
        }
    };
    
    // 3. Update User Role (Promote/Demote)
    const handleUpdateUserRole = async (userId, currentRole) => {
        const newRole = currentRole === 'admin' ? 'user' : 'admin';
        if (!window.confirm(`Change user role to '${newRole}'?`)) return;

        const res = await authenticatedFetch(`${API_URL}/users/${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role: newRole })
        });
        
        if (res && res.ok) {
            alert(`User role changed to ${newRole}!`);
            fetchData();
        } else if (res) {
            alert(`Error: ${res.data.message}`);
        }
    };
    
    // 🔥 4. Toggle Item Status
    const handleToggleItemStatus = async (itemId, currentStatus) => {
        const newStatus = currentStatus === 'Lost' ? 'Found' : 'Lost';
        if (!window.confirm(`Are you sure you want to change this item status to '${newStatus}'?`)) return;

        const res = await authenticatedFetch(`${API_URL}/items/${itemId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus }) // Only send the status update
        });
        
        if (res && res.ok) {
            alert(`Item status toggled to ${newStatus}!`);
            fetchData(); 
        } else if (res) {
            alert(`Error: ${res.data.message}`);
        }
    };

    const loggedInUserEmail = JSON.parse(localStorage.getItem('user'))?.email;

    if (loading) return <div className="text-center mt-5 text-secondary">Loading Admin Data...</div>;
    if (error) return <div className="text-center mt-5 text-danger">{error}</div>;


    // --- SUB-COMPONENTS FOR FORMS/MODALS ---

    const AddUserModal = ({ onClose }) => {
        const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'user' });
        const [message, setMessage] = useState('');

        const handleSubmit = async (e) => {
            e.preventDefault();
            setMessage('');

            // CRITICAL: Reuse the standard signup route, which accepts name, email, password
            const res = await authenticatedFetch(`${AUTH_URL}/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res && res.ok) {
                // If it's an admin user being added, we need to explicitly promote them
                if (formData.role === 'admin' && res.data.user?.id) {
                     await authenticatedFetch(`${API_URL}/users/${res.data.user.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ role: 'admin' })
                    });
                }

                setMessage("✅ User created successfully!");
                fetchData();
                setTimeout(onClose, 1500);
            } else if (res) {
                setMessage(`⚠️ Error: ${res.data.message}`);
            }
        };

        return (
            <ModalWrapper title="Add New User Account" onClose={onClose}>
                <form onSubmit={handleSubmit} className="p-3">
                    <input type="text" name="name" placeholder="Name" required onChange={(e) => setFormData({...formData, name: e.target.value})} className="form-control mb-3" />
                    <input type="email" name="email" placeholder="Email" required onChange={(e) => setFormData({...formData, email: e.target.value})} className="form-control mb-3" />
                    <input type="password" name="password" placeholder="Password" required onChange={(e) => setFormData({...formData, password: e.target.value})} className="form-control mb-3" />
                    
                    <select name="role" onChange={(e) => setFormData({...formData, role: e.target.value})} value={formData.role} className="form-select mb-3">
                        <option value="user">User (Standard)</option>
                        <option value="admin">Admin (Portal Manager)</option>
                    </select>

                    <button type="submit" className="btn btn-primary w-100">Create User</button>
                    {message && <p className="text-center mt-3 small text-info">{message}</p>}
                </form>
            </ModalWrapper>
        );
    };

    const EditItemModal = ({ item, onClose }) => {
        const [formData, setFormData] = useState(item);
        const [message, setMessage] = useState('');

        const handleSubmit = async (e) => {
            e.preventDefault();
            setMessage('');
            
            // Note: Since image upload is complex and not essential for admin edit, we only update text data.
            const res = await authenticatedFetch(`${API_URL}/items/${item._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                // Only sending fields the backend expects
                body: JSON.stringify({
                    name: formData.name,
                    description: formData.description,
                    status: formData.status,
                    lostLocation: formData.lostLocation,
                    meetLocation: formData.meetLocation,
                    contactName: formData.contactName,
                    contactInfo: formData.contactInfo
                })
            });

            if (res && res.ok) {
                setMessage("✅ Item updated successfully!");
                fetchData();
                setTimeout(onClose, 1500);
            } else if (res) {
                setMessage(`⚠️ Error: ${res.data.message}`);
            }
        };

        return (
            <ModalWrapper title={`Edit Item: ${item.name}`} onClose={onClose}>
                <form onSubmit={handleSubmit} className="p-3">
                    <input type="text" name="name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="form-control mb-3" placeholder="Item Name" required />
                    <textarea name="description" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="form-control mb-3" placeholder="Description"></textarea>
                    
                    <select name="status" value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="form-select mb-3">
                        <option value="Lost">Lost</option>
                        <option value="Found">Found</option>
                    </select>
                    
                    {/* Display Location field based on item type */}
                    <input 
                        type="text" 
                        name="lostLocation" 
                        value={formData.lostLocation || ''} 
                        onChange={(e) => setFormData({...formData, lostLocation: e.target.value})} 
                        className="form-control mb-3" 
                        placeholder={formData.status === 'Lost' ? "Last Known Location" : "Found Location"} 
                        required 
                    />
                    
                    <input type="text" name="contactName" value={formData.contactName || ''} onChange={(e) => setFormData({...formData, contactName: e.target.value})} className="form-control mb-3" placeholder="Contact Name" required />
                    <input type="text" name="contactInfo" value={formData.contactInfo || ''} onChange={(e) => setFormData({...formData, contactInfo: e.target.value})} className="form-control mb-3" placeholder="Contact Info (Email/Phone)" required />


                    <button type="submit" className="btn btn-warning w-100">Save Changes</button>
                    {message && <p className="text-center mt-3 small text-info">{message}</p>}
                </form>
            </ModalWrapper>
        );
    };

    const EditUserModal = ({ user, onClose }) => {
        const [formData, setFormData] = useState(user);
        const [message, setMessage] = useState('');

        const handleSubmit = async (e) => {
            e.preventDefault();
            setMessage('');
            
            // Only send name, email, and role for update
            const updateData = {
                name: formData.name,
                email: formData.email,
                role: formData.role
            };

            const res = await authenticatedFetch(`${API_URL}/users/${user._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updateData)
            });

            if (res && res.ok) {
                setMessage("✅ User details updated successfully!");
                fetchData();
                setTimeout(onClose, 1500);
            } else if (res) {
                setMessage(`⚠️ Error: ${res.data.message}`);
            }
        };

        return (
            <ModalWrapper title={`Edit User: ${user.name}`} onClose={onClose}>
                <form onSubmit={handleSubmit} className="p-3">
                    <input type="text" name="name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="form-control mb-3" placeholder="Full Name" required />
                    <input type="email" name="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="form-control mb-3" placeholder="Email" required />
                    
                    <select name="role" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="form-select mb-3">
                        <option value="user">User (Standard)</option>
                        <option value="admin">Admin (Portal Manager)</option>
                    </select>

                    <button type="submit" className="btn btn-warning w-100" disabled={formData.email === loggedInUserEmail}>Save Changes</button>
                    {message && <p className="text-center mt-3 small text-info">{message}</p>}
                    {formData.email === loggedInUserEmail && <p className="text-danger text-center mt-2 small">Cannot edit your own account details.</p>}
                </form>
            </ModalWrapper>
        );
    };


    // --- MODAL WRAPPER (To keep component clean) ---
    const ModalWrapper = ({ title, onClose, children }) => (
        <div 
            className="modal fade show" 
            style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.6)' }}
            tabIndex="-1" 
            onClick={onClose}
        >
            <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                <div className="modal-content bg-light text-dark rounded-4 shadow-lg">
                    <div className="modal-header">
                        <h5 className="modal-title">{title}</h5>
                        <button type="button" className="btn-close" onClick={onClose}></button>
                    </div>
                    <div className="modal-body">{children}</div>
                </div>
            </div>
        </div>
    );


    // --- MAIN RENDER ---
    return (
        <div className="container mt-4">
            <h1 className="text-primary mb-4">👑 Admin Dashboard</h1>
            
            {/* Tab Navigation */}
            <ul className="nav nav-tabs mb-4">
                <li className="nav-item">
                    <button 
                        className={`nav-link ${activeTab === 'items' ? 'active' : ''}`} 
                        onClick={() => setActiveTab('items')}
                    >
                        Lost & Found Items ({items.length})
                    </button>
                </li>
                <li className="nav-item">
                    <button 
                        className={`nav-link ${activeTab === 'users' ? 'active' : ''}`} 
                        onClick={() => setActiveTab('users')}
                    >
                        User Management ({users.length})
                    </button>
                </li>
            </ul>

            {/* --- ITEMS TABLE --- */}
            {activeTab === 'items' && (
                <div className="card shadow">
                    <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                        All Item Records
                    </div>
                    <div className="card-body">
                        <div className="table-responsive">
                            <table className="table table-striped table-hover">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Item Name</th>
                                        <th>Status</th>
                                        <th>Location</th>
                                        <th>Posted By</th>
                                        <th>Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="text-center text-muted p-4">
                                                No items found in the database. Post a lost or found item first.
                                            </td>
                                        </tr>
                                    ) : (
                                        items.map((item, index) => (
                                            <tr key={item._id}>
                                                <td>{index + 1}</td>
                                                <td>{item.name}</td>
                                                <td>
                                                    <span className={`badge ${item.status === 'Lost' ? 'bg-danger' : 'bg-success'}`}>
                                                        {item.status}
                                                    </span>
                                                </td>
                                                <td>{item.lostLocation || item.meetLocation || 'N/A'}</td>
                                                <td>{item.postedBy ? item.postedBy.name : 'N/A'}</td> 
                                                <td>{new Date(item.date).toLocaleDateString()}</td>
                                                <td>
                                                    {/* 🔥 NEW: Toggle Status Button */}
                                                    <button 
                                                        className={`btn btn-sm me-2 ${item.status === 'Lost' ? 'btn-success' : 'btn-warning'}`}
                                                        onClick={() => handleToggleItemStatus(item._id, item.status)}
                                                    >
                                                        {item.status === 'Lost' ? 'Mark Found' : 'Mark Lost'}
                                                    </button>
                                                    <button 
                                                        className="btn btn-sm btn-secondary me-2"
                                                        onClick={() => setEditItem(item)} // Open Edit Modal
                                                    >
                                                        Edit Details
                                                    </button>
                                                    <button 
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => handleDeleteItem(item._id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
            
            {/* --- USERS TABLE --- */}
            {activeTab === 'users' && (
                <div className="card shadow">
                    <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                        All User Records
                        <button className="btn btn-success btn-sm" onClick={() => setShowAddUserModal(true)}>
                            + Add New User
                        </button>
                    </div>
                    <div className="card-body">
                        <div className="table-responsive">
                            <table className="table table-striped table-hover">
                                {/* ... (User table headers/body remain the same) ... */}
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user, index) => (
                                        <tr key={user._id}>
                                            <td>{index + 1}</td>
                                            <td>{user.name}</td>
                                            <td>{user.email}</td>
                                            <td>
                                                <span className={`badge ${user.role === 'admin' ? 'bg-warning text-dark' : 'bg-secondary'}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td>
                                                {/* 🔥 NEW: Promote/Demote Button */}
                                                <button 
                                                    className={`btn btn-sm me-2 ${user.role === 'admin' ? 'btn-outline-warning' : 'btn-success'}`}
                                                    onClick={() => handleUpdateUserRole(user._id, user.role)}
                                                    disabled={user.email === loggedInUserEmail}
                                                >
                                                    {user.role === 'admin' ? 'Demote' : 'Promote'}
                                                </button>
                                                <button 
                                                    className="btn btn-sm btn-secondary me-2"
                                                    onClick={() => setEditUser(user)} // Open Edit Modal
                                                    disabled={user.email === loggedInUserEmail}
                                                >
                                                    Edit Details
                                                </button>
                                                <button 
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => handleDeleteUser(user._id)}
                                                    disabled={user.email === loggedInUserEmail}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
            
            {/* --- MODAL RENDERING --- */}
            {showAddUserModal && <AddUserModal onClose={() => setShowAddUserModal(false)} />}
            {editItem && <EditItemModal item={editItem} onClose={() => setEditItem(null)} />}
            {editUser && <EditUserModal user={editUser} onClose={() => setEditUser(null)} />}
        </div>
    );
}

export default AdminDashboard;
