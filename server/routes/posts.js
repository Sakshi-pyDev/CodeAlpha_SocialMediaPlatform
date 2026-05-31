// ============================================
// routes/posts.js — Post Routes
// ============================================
const router = require("express").Router();
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");
const {
  createPost,
  getAllPosts,
  getPost,
  updatePost,
  deletePost,
  likePost,
} = require("../controllers/postController");

// GET  /api/posts         → Get all posts (Feed)
router.get("/", getAllPosts);

// POST /api/posts         → Create a post (Protected, with optional image)
router.post("/", protect, upload.single("image"), createPost);

// GET  /api/posts/:id     → Get a single post
router.get("/:id", getPost);

// PUT  /api/posts/:id     → Edit own post (Protected)
router.put("/:id", protect, upload.single("image"), updatePost);

// DELETE /api/posts/:id   → Delete own post (Protected)
router.delete("/:id", protect, deletePost);

// PUT  /api/posts/:id/like → Like or unlike (Protected)
router.put("/:id/like", protect, likePost);

module.exports = router;
