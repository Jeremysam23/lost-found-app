import React, { useState } from "react";

function ItemCard({ item }) {
  const [showPopup, setShowPopup] = useState(false);
  const buttonText = item.status === "Lost" ? "I Found This" : "Claim Item";
  const color = item.status === "Lost" ? "#ff4757" : "#2ed573";

  return (
    <div
      style={{
        border: "1px solid #ddd",
        borderRadius: "10px",
        padding: "15px",
        width: "280px",
        boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
      }}
    >
      {item.imageUrl && (
        <img
          src={item.imageUrl}
          alt={item.name}
          style={{
            width: "100%",
            height: "160px",
            borderRadius: "8px",
            objectFit: "cover",
            marginBottom: "10px",
          }}
        />
      )}
      <h3>{item.name}</h3>
      <p>{item.description}</p>
      {item.lostLocation && <p>📍 Lost At: {item.lostLocation}</p>}
      {item.meetLocation && <p>🏫 Meeting Spot: {item.meetLocation}</p>}
      <p>
        <b>Status:</b> {item.status}
      </p>

      <button
        onClick={() => setShowPopup(true)}
        style={{
          backgroundColor: color,
          color: "white",
          border: "none",
          padding: "8px 12px",
          borderRadius: "6px",
          cursor: "pointer",
        }}
      >
        {buttonText}
      </button>

      {showPopup && (
        <div
          style={{
            position: "fixed",
            top: "0",
            left: "0",
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "10px",
              width: "300px",
            }}
          >
            <h3>📞 Contact Info</h3>
            <p>
              <b>Name:</b> {item.contactName}
            </p>
            <p>
              <b>Contact:</b> {item.contactInfo}
            </p>
            <p>
              <b>Meeting Spot:</b> {item.meetLocation || "—"}
            </p>
            <button
              onClick={() => setShowPopup(false)}
              style={{
                background: "#333",
                color: "white",
                border: "none",
                padding: "8px",
                borderRadius: "5px",
                width: "100%",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ItemCard;
