const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
  name: String,
  description: String,
  status: String, // "Lost" or "Found"
  lostLocation: String,
  meetLocation: String,
  contactName: String,
  contactInfo: String,
  image: String,
  date: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Item", itemSchema);
