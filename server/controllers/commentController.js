// ============================================
// controllers/commentController.js
// ============================================
const Comment = require("../models/Comment");
const Post    = require("../models/Post");

// ── ADD COMMENT ───────────────────────────────
// POST /api/comments/:postId  (Protected)
exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: "Comment text is required" });

    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    // Create comment
    const comment = await Comment.create({
      userId: req.user.id,
      postId: req.params.postId,
      text,
    });

    // Link comment to post
    post.comments.push(comment._id);
    await post.save();

    // Return populated comment
    await comment.populate("userId", "username profilePicture");
    res.status(201).json({ message: "Comment added!", comment });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ── DELETE COMMENT ────────────────────────────
// DELETE /api/comments/:id  (Protected — only author)
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    if (comment.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own comments" });
    }

    // Remove comment reference from post
    await Post.findByIdAndUpdate(comment.postId, {
      $pull: { comments: comment._id },
    });

    await comment.deleteOne();
    res.json({ message: "Comment deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
