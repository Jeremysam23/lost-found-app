import React, { useEffect, useState } from "react";
import ReportItem from "./ReportItem"; // your existing form component

// 🔥 Step 1: Get the API Base URL from the environment variable
const API_BASE_URL = process.env.REACT_APP_API_URL;

function Home() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("Lost");
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [showReportForm, setShowReportForm] = useState(false);
  const [loading, setLoading] = useState(true);

  // Note: This is the public, non-protected fetch, so no token is needed here.
  useEffect(() => {
    setLoading(true);
    // 🔥 Step 2: Use the API_BASE_URL variable in the fetch call
    fetch(`${API_BASE_URL}/api/items`)
      .then((res) => res.json())
      .then((data) => setItems(data))
      .catch((err) => console.error("Error fetching items:", err))
      .finally(() => setLoading(false));
  }, []);

  // 🔥 FIX: Safer and more efficient filtering logic
  const filteredItems = items.filter(
    (item) => {
      // 1. Filter by Status (Lost/Found)
      if (item.status !== filter) {
        return false;
      }
      
      // If search bar is empty, return everything for the active status
      if (!search.trim()) {
        return true;
      }

      // 2. Filter by Search Term (Case-insensitive check across multiple fields)
      const searchTerm = search.toLowerCase();
      
      // Use logical OR to check name, lostLocation, and meetLocation safely
      const matchesName = item.name?.toLowerCase().includes(searchTerm) || false;
      const matchesLostLocation = item.lostLocation?.toLowerCase().includes(searchTerm) || false;
      const matchesMeetLocation = item.meetLocation?.toLowerCase().includes(searchTerm) || false;
      
      return matchesName || matchesLostLocation || matchesMeetLocation;
    }
  );

  const handleView = (item) => setSelectedItem(item);
  const closePopup = () => setShowReportForm(false); // Used for closing the Report form
  const closeView = () => setSelectedItem(null); // Used for closing the item view popup

  // Utility component for subtle card effects
  const CardWrapper = ({ children, status }) => {
      const isLost = status === "Lost";
      const borderColor = isLost ? '#f87171' : '#34d399';
      
      const [isHovered, setIsHovered] = useState(false);
      const cardStyle = {
          backgroundColor: "#1f2937", // Darker card background
          color: "#f1f5f9",
          transition: 'transform 0.3s ease-out, box-shadow 0.3s ease-out',
          borderBottom: `4px solid ${borderColor}`,
          transform: isHovered ? 'translateY(-5px)' : 'translateY(0)',
          boxShadow: isHovered 
              ? `0 10px 20px rgba(0, 0, 0, 0.4), 0 0 10px ${borderColor}40` // Subtle glow
              : '0 4px 8px rgba(0, 0, 0, 0.2)',
          borderRadius: '0.75rem',
          cursor: 'pointer'
      };

      return (
          <div 
              style={cardStyle}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
          >
              {children}
          </div>
      );
  };

  return (
    <div
      // Outer wrapper guarantees 100% width and height
      className="w-100 min-vh-100"
      style={{
        backgroundColor: "#0f172a", // Deep background
        color: "#e2e8f0",
        minHeight: '100vh',
        padding: 0, 
        overflowX: 'hidden'
      }}
    >
      <div 
        // FIX: Aggressive padding/margin reset wrapper 
        style={{ margin: 0, padding: "40px 20px", width: '100%', maxWidth: '100vw' }}
      > 
        {/* Header */}
        <div className="text-center mb-5 pt-4">
          <h1 className="fw-extrabold text-light text-shadow-md" style={{ letterSpacing: '1px' }}>
            🎒 Lost & Found Portal
          </h1>
          <p className="text-gray-400 mb-4">
            Helping you reconnect with what matters most.
          </p>

          {/* Report Button - Interactive Pulse Effect */}
          <button
            className="btn rounded-pill px-5 py-3 fw-bold text-lg"
            onClick={() => setShowReportForm(true)}
            style={{
              backgroundColor: "#ef4444", 
              color: "white", 
              border: 'none', 
              boxShadow: '0 6px 15px rgba(239, 68, 68, 0.4)',
              transition: 'transform 0.2s',
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            📝 Report Lost or Found Item
          </button>
        </div>

        {/* Filter Tabs */}
        <ul className="nav nav-pills justify-content-center mb-4" style={{ backgroundColor: '#1f2937', borderRadius: '10px', padding: '5px' }}>
          <li className="nav-item">
            <button
              className={`nav-link fw-semibold ${
                filter === "Lost" ? "active bg-danger text-white shadow" : "text-gray-300"
              }`}
              onClick={() => setFilter("Lost")}
              style={{ transition: 'all 0.3s' }}
            >
              🔍 Lost Items
            </button>
          </li>
          <li className="nav-item ms-2">
            <button
              className={`nav-link fw-semibold ${
                filter === "Found" ? "active bg-success text-white shadow" : "text-gray-300"
              }`}
              onClick={() => setFilter("Found")}
              style={{ transition: 'all 0.3s' }}
            >
              🎉 Found Items
            </button>
          </li>
        </ul>

        {/* Search Bar - Enhanced Focus Effect */}
        <div className="d-flex justify-content-center mb-5">
          <input
            type="text"
            className="form-control w-75 shadow-lg"
            placeholder={`Search ${filter.toLowerCase()} items by name or location...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              backgroundColor: "#0f172a",
              color: "white",
              border: "1px solid #334155",
              borderRadius: '8px',
              padding: '12px',
              transition: 'border-color 0.3s, box-shadow 0.3s',
            }}
            onFocus={(e) => e.target.style.borderColor = filter === 'Lost' ? '#f87171' : '#34d399'}
            onBlur={(e) => e.target.style.borderColor = '#334155'}
          />
        </div>
        
        {loading && <div className="text-center mt-5 text-info">Loading items...</div>}

        {/* Items Grid */}
        {!loading && (
          <div className="row g-4">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <div className="col-lg-4 col-md-6" key={item._id}>
                  {/* Apply interactive card wrapper */}
                  <CardWrapper status={item.status}>
                    {item.image && (
                      <img
                        // 🔥 Step 3: Use API_BASE_URL for image source
                        src={`${API_BASE_URL}/uploads/${item.image}`}
                        className="card-img-top"
                        alt={item.name}
                        style={{ height: "200px", objectFit: "cover", borderTopLeftRadius: '0.75rem', borderTopRightRadius: '0.75rem' }}
                        onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/600x200/475569/ffffff?text=No+Image'; }}
                      />
                    )}
                    <div className="p-4">
                      <h5 className="card-title fw-bold text-lg mb-2">{item.name}</h5>
                      <p className="text-sm text-gray-400 mb-3" style={{ height: '3em', overflow: 'hidden' }}>
                          {item.description}
                      </p>
                      
                      <div className="mb-3">
                          <p className="text-xs text-gray-500 mb-1">
                              {item.status === "Lost" ? "Lost Near:" : "Found At:"}
                          </p>
                          <p className={`fw-semibold ${item.status === "Lost" ? "text-danger" : "text-success"}`}>
                              📍 {item.lostLocation || item.meetLocation || "Unspecified Area"}
                          </p>
                      </div>

                      <button
                        className={`btn w-100 fw-bold ${
                          item.status === "Lost" ? "btn-success" : "btn-warning text-dark"
                        } rounded-pill`}
                        onClick={() => handleView(item)}
                        style={{ transition: 'transform 0.2s' }}
                        onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      >
                        {item.status === "Lost"
                          ? "I Found This"
                          : "Claim This Item"}
                      </button>
                    </div>
                  </CardWrapper>
                </div>
              ))
            ) : (
              <div className="text-center text-muted mt-5 w-100">
                <p className="fs-5">No {filter.toLowerCase()} items recorded yet.</p>
                <p>Be the first to report one!</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Item View Popup (Modal) */}
      {selectedItem && (
        <div
          className="modal show fade"
          // FIX: Ensure full width and height for the overlay
          style={{ 
            display: "block", 
            background: "rgba(0,0,0,0.8)",
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 1050 
          }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 shadow-2xl bg-gray-800 text-light border-0">
              <div 
                  className="modal-header border-gray-700" 
                  style={{ backgroundColor: '#1e2937' }} // FIX: Set dark background for modal-header
              >
                <h5 className="modal-title fw-bold">{selectedItem.name}</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={closeView}
                ></button>
              </div>
              <div 
                  className="modal-body text-start p-4"
                  style={{ backgroundColor: '#1e2937' }} // FIX: Set dark background for modal-body
              >
                <p className="mb-3">{selectedItem.description}</p>
                <hr className="border-gray-700" />
                
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <p className="text-sm text-gray-400 mb-0">Posted On: {new Date(selectedItem.date).toLocaleDateString()}</p>
                    <span className={`badge fs-6 p-2 ${selectedItem.status === 'Lost' ? 'bg-danger' : 'bg-success'}`}>
                        {selectedItem.status}
                    </span>
                </div>

                <h6 className="fw-bold mb-2">
                    {selectedItem.status === "Lost" ? "👤 Owner Contact" : "👤 Finder Contact"}
                </h6>
                <div 
                    // FIX: Removing conflicting alert class and ensuring text is bright white
                    className="p-3" 
                    style={{ backgroundColor: '#1f2937', color: '#fff', borderRadius: '0.5rem' }} 
                >
                    <p className="mb-1"><b>Name:</b> <span style={{ color: '#e2e8f0' }}>{selectedItem.contactName}</span></p>
                    <p className="mb-0"><b>Info:</b> <span style={{ color: '#e2e8f0' }}>{selectedItem.contactInfo}</span></p>
                </div>

              </div>
              <div 
                  className="modal-footer border-gray-700"
                  style={{ backgroundColor: '#1e2937' }} // FIX: Set dark background for modal-footer
              >
                <button
                  className="btn btn-secondary rounded-pill fw-semibold"
                  onClick={closeView}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Form Popup (Modal) */}
      {showReportForm && (
        <div
          className="modal show fade"
          // FIX: Ensure full width and height for the overlay
          style={{ 
            display: "block", 
            background: "rgba(0,0,0,0.8)",
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 1050 
          }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content bg-dark text-light rounded-4 border-0">
              <div className="modal-header border-secondary">
                <h5 className="modal-title">📝 Report Lost/Found Item</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={closePopup}
                ></button>
              </div>
              <div className="modal-body">
                {/* FIX: Ensure the modal body has a dark background by explicitly setting it */}
                <div className="bg-white rounded p-1" style={{ backgroundColor: '#0f172a' }}>
                    <ReportItem closeForm={closePopup} refreshItems={() => { setLoading(true); window.location.reload(); }}/>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
