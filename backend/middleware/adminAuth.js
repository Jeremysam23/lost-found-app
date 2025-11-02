// backend/middleware/adminAuth.js
const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
    // 1. Get token from Authorization header (format: Bearer <token>)
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
        return res.status(401).json({ msg: 'Authorization denied. No token provided.' });
    }

    try {
        // 2. Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // 3. Check for Admin Role 🔥
        if (decoded.role !== 'admin') {
            return res.status(403).json({ msg: 'Forbidden: Admin privileges required.' });
        }

        // Add user payload (id, email, role) to the request object
        req.user = decoded; 
        next();
    } catch (e) {
        res.status(401).json({ msg: 'Token is not valid.' });
    }
};