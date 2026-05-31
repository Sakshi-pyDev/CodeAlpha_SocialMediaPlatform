// ============================================
// routes/users.js — User Routes
// ============================================
const router  = require("express").Router();
const { protect } = require("../middleware/auth");
const upload  = require("../middleware/upload");
const {
  getUserProfile,
  updateProfile,
  followUser,
  searchUsers,
  getUserPosts,
} = require("../controllers/userController");

// GET  /api/users/search?q=...   → Search users (Protected)
router.get("/search", protect, searchUsers);

// GET  /api/users/:id            → View any user's profile
router.get("/:id", getUserProfile);

// PUT  /api/users/:id            → Update own profile (Protected, with optional image)
router.put("/:id", protect, upload.single("profilePicture"), updateProfile);

// PUT  /api/users/:id/follow     → Follow or unfollow (Protected)
router.put("/:id/follow", protect, followUser);

// GET  /api/users/:id/posts      → Get a user's posts
router.get("/:id/posts", getUserPosts);

module.exports = router;
