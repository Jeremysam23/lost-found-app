// backend/models/User.js

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  
  // 1. Made password required, but added 'select: false' 
  //    so it's excluded by default when querying users.
  password: { type: String, required: true, select: false }, 
  
  picture: { type: String, default: "" },
  
  // 🔥 CRITICAL ADDITION: The role field
  //    'enum' restricts possible values to only 'user' or 'admin'.
  role: { 
    type: String, 
    enum: ["user", "admin"], 
    default: "user" 
  }
});

module.exports = mongoose.model("User", userSchema);