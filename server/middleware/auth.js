// ============================================
// middleware/auth.js — JWT Authentication Middleware
// ============================================
const jwt = require("jsonwebtoken");

/**
 * Protects routes by verifying the JWT token.
 * Expects: Authorization: Bearer <token>
 * On success: attaches req.user = { id, username, email }
 */
const protect = (req, res, next) => {
  // 1. Get token from Authorization header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided. Please log in." });
  }

  const token = authHeader.split(" ")[1]; // Extract token after "Bearer "

  try {
    // 2. Verify token using the secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Attach decoded user info to request object
    req.user = decoded; // { id, username, email, iat, exp }
    next(); // Proceed to the next middleware/controller
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token. Please log in again." });
  }
};

module.exports = { protect };
