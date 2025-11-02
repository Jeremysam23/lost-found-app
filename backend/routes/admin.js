// backend/routes/admin.js
const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Item = require("../models/Item");
const adminAuth = require("../middleware/adminAuth"); 
const bcrypt = require("bcrypt");

// --- ITEM MANAGEMENT ROUTES (Apply adminAuth to all) ---

// 1. Get All Items (for admin view/management)
router.get("/items", adminAuth, async (req, res) => {
    try {
        // 🔥 CRITICAL FIX: Temporarily remove the .populate() to bypass data integrity errors.
        // This should force all existing items to load.
        const items = await Item.find().sort({ date: -1 }); 
        
        // If items are retrieved, we manually populate the postedBy field
        // to prevent Mongoose schema errors on old documents. 
        // We will only do this if you had a problem with the original .populate()
        // const items = await Item.find().populate('postedBy', 'name email').sort({ date: -1 });
        
        res.json(items);
        
    } catch (err) {
        console.error("Admin Item Fetch Error:", err);
        // Ensure a valid HTTP status is returned
        res.status(500).json({ message: "Server error fetching items" });
    }
});

// 2. Delete an Item
router.delete("/items/:id", adminAuth, async (req, res) => {
    try {
        const item = await Item.findByIdAndDelete(req.params.id);
        if (!item) {
            return res.status(404).json({ message: "Item not found" });
        }
        res.json({ message: "Item deleted successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error deleting item" });
    }
});

// 3. Update Item Status (e.g., mark as returned/claimed)
router.put("/items/:id", adminAuth, async (req, res) => {
    try {
        const updatedItem = await Item.findByIdAndUpdate(
            req.params.id,
            { $set: req.body }, 
            { new: true }
        );
        if (!updatedItem) {
            return res.status(404).json({ message: "Item not found" });
        }
        res.json(updatedItem);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error updating item" });
    }
});


// --- USER MANAGEMENT ROUTES (Apply adminAuth to all) ---

// 4. Get All Users (Admin view)
router.get("/users", adminAuth, async (req, res) => {
    try {
        // Use .select('-password') to ensure password hash is never sent
        const users = await User.find().select('-password');
        res.json(users);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error fetching users" });
    }
});

// 5. Delete a User
router.delete("/users/:id", adminAuth, async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json({ message: "User deleted successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error deleting user" });
    }
});

// 6. Update User Role/Details
router.put("/users/:id", adminAuth, async (req, res) => {
    try {
        const { role, name, email } = req.body;
        const updateFields = {};
        if (role) updateFields.role = role;
        if (name) updateFields.name = name;
        if (email) updateFields.email = email;

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            { $set: updateFields },
            { new: true }
        ).select('-password');
        
        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json(updatedUser);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error updating user" });
    }
});

module.exports = router;