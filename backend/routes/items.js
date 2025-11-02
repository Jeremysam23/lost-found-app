const express = require("express");
const router = express.Router();
const multer = require("multer");
const Item = require("../models/Item");

// Image upload setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// ✅ Add new item (Lost or Found)
router.post("/add", upload.single("image"), async (req, res) => {
  try {
    const newItem = new Item({
      name: req.body.name,
      description: req.body.description,
      status: req.body.status, // Lost / Found
      lostLocation: req.body.lostLocation,
      meetLocation: req.body.meetLocation,
      contactName: req.body.contactName,
      contactInfo: req.body.contactInfo,
      image: req.file ? req.file.filename : null,
      date: new Date(),
    });

    await newItem.save();
    res.status(201).json({ message: "Item added successfully", item: newItem });
  } catch (err) {
    console.error("Error saving item:", err);
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get all items
router.get("/", async (req, res) => {
  try {
    const items = await Item.find().sort({ date: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
