// ============================================
// routes/comments.js — Comment Routes
// ============================================
const router = require("express").Router();
const { protect } = require("../middleware/auth");
const { addComment, deleteComment } = require("../controllers/commentController");

// POST   /api/comments/:postId  → Add a comment to a post (Protected)
router.post("/:postId", protect, addComment);

// DELETE /api/comments/:id      → Delete own comment (Protected)
router.delete("/:id", protect, deleteComment);

module.exports = router;
