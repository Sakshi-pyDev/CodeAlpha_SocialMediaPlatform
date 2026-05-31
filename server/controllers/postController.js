// ============================================
// controllers/postController.js
// ============================================
const Post    = require("../models/Post");
const Comment = require("../models/Comment");

// ── CREATE POST ───────────────────────────────
// POST /api/posts  (Protected)
exports.createPost = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: "Post content is required" });

    const post = await Post.create({
      userId:  req.user.id,
      content,
      image: req.file ? `/uploads/${req.file.filename}` : "",
    });

    // Populate author info before returning
    await post.populate("userId", "username profilePicture");
    res.status(201).json({ message: "Post created!", post });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ── GET ALL POSTS (Feed) ──────────────────────
// GET /api/posts
exports.getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("userId", "username profilePicture")
      .populate({
        path: "comments",
        populate: { path: "userId", select: "username profilePicture" },
      })
      .sort({ createdAt: -1 }); // Newest first

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ── GET SINGLE POST ───────────────────────────
// GET /api/posts/:id
exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("userId", "username profilePicture")
      .populate({
        path: "comments",
        populate: { path: "userId", select: "username profilePicture" },
      });

    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ── UPDATE POST ───────────────────────────────
// PUT /api/posts/:id  (Protected — only author)
exports.updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    // Only the post author can update
    if (post.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only edit your own posts" });
    }

    const { content } = req.body;
    if (content) post.content = content;
    if (req.file)  post.image  = `/uploads/${req.file.filename}`;

    await post.save();
    await post.populate("userId", "username profilePicture");
    res.json({ message: "Post updated!", post });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ── DELETE POST ───────────────────────────────
// DELETE /api/posts/:id  (Protected — only author)
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own posts" });
    }

    // Also delete all comments belonging to this post
    await Comment.deleteMany({ postId: post._id });
    await post.deleteOne();

    res.json({ message: "Post deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ── LIKE / UNLIKE POST ────────────────────────
// PUT /api/posts/:id/like  (Protected)
exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const alreadyLiked = post.likes.includes(req.user.id);

    if (alreadyLiked) {
      // Remove like (unlike)
      post.likes = post.likes.filter((id) => id.toString() !== req.user.id);
    } else {
      // Add like
      post.likes.push(req.user.id);
    }

    await post.save();
    res.json({ likes: post.likes, liked: !alreadyLiked });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
