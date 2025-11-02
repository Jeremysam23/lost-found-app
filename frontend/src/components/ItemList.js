import React, { useEffect, useState } from "react";
import ItemCard from "../components/ItemCard";

function ItemList() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/items")
      .then((res) => res.json())
      .then((data) => setItems(data))
      .catch((err) => console.error("Error fetching items:", err));
  }, []);

  const lostItems = items.filter((i) => i.status === "Lost");
  const foundItems = items.filter((i) => i.status === "Found");

  return (
    <div style={{ padding: "20px" }}>
      <h2>🔍 Lost & Found Portal</h2>

      <h3 style={{ marginTop: "20px" }}>📕 Lost Items</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "15px" }}>
        {lostItems.length === 0 ? (
          <p>No lost items yet.</p>
        ) : (
          lostItems.map((item) => <ItemCard key={item._id} item={item} />)
        )}
      </div>

      <h3 style={{ marginTop: "30px" }}>📗 Found Items</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "15px" }}>
        {foundItems.length === 0 ? (
          <p>No found items yet.</p>
        ) : (
          foundItems.map((item) => <ItemCard key={item._id} item={item} />)
        )}
      </div>
    </div>
  );
}

export default ItemList;
