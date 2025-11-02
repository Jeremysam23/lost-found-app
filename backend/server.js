// backend/server.js

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

// ✅ Load environment variables from .env file
dotenv.config();

const app = express();

// ✅ Middleware
app.use(cors()); // Allow cross-origin requests (you can restrict later for security)
app.use(express.json()); // Parse JSON request bodies
app.use("/uploads", express.static(path.join(__dirname, "uploads"))); // Serve uploaded files

// ✅ Import Routes
const itemRoutes = require("./routes/items");
const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin"); // Admin-only routes

// ✅ Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch((err) => console.error("❌ MongoDB connection error:", err.message));

// ✅ API Routes
app.use("/api/items", itemRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

// ✅ Health Check Route
app.get("/", (req, res) => {
  res.send("🚀 Lost & Found Portal Backend is running successfully!");
});

// ✅ Error Handling Middleware (optional but recommended)
app.use((err, req, res, next) => {
  console.error("🔥 Server Error:", err.stack);
  res.status(500).json({ message: "Something went wrong on the server!" });
});

// ✅ Start the Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
