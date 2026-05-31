// ============================================
// routes/auth.js — Authentication Routes
// ============================================
const router = require("express").Router();
const { register, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

// POST /api/auth/register  → Create new account
router.post("/register", register);

// POST /api/auth/login     → Login and get token
router.post("/login", login);

// GET  /api/auth/me        → Get logged-in user (Protected)
router.get("/me", protect, getMe);

module.exports = router;
