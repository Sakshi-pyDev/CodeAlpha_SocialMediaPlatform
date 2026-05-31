// ============================================
// controllers/userController.js
// ============================================
const User = require("../models/User");
const Post = require("../models/Post");

// ── GET USER PROFILE ──────────────────────────
// GET /api/users/:id
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate("followers", "username profilePicture")
      .populate("following", "username profilePicture");

    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ── UPDATE USER PROFILE ───────────────────────
// PUT /api/users/:id  (Protected)
exports.updateProfile = async (req, res) => {
  try {
    // Only allow the user to update their own profile
    if (req.user.id !== req.params.id) {
      return res.status(403).json({ message: "You can only update your own profile" });
    }

    const { bio } = req.body;
    const updateData = {};
    if (bio !== undefined) updateData.bio = bio;

    // If a new profile picture was uploaded
    if (req.file) {
      updateData.profilePicture = `/uploads/${req.file.filename}`;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Profile updated!", user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ── FOLLOW / UNFOLLOW ─────────────────────────
// PUT /api/users/:id/follow  (Protected)
exports.followUser = async (req, res) => {
  try {
    const targetId = req.params.id;      // User to follow/unfollow
    const currentId = req.user.id;       // Logged-in user

    if (targetId === currentId) {
      return res.status(400).json({ message: "You cannot follow yourself" });
    }

    const targetUser  = await User.findById(targetId);
    const currentUser = await User.findById(currentId);

    if (!targetUser) return res.status(404).json({ message: "User not found" });

    const isFollowing = targetUser.followers.includes(currentId);

    if (isFollowing) {
      // ── Unfollow ──
      await User.findByIdAndUpdate(targetId,  { $pull: { followers: currentId } });
      await User.findByIdAndUpdate(currentId, { $pull: { following: targetId } });
      res.json({ message: "Unfollowed successfully", following: false });
    } else {
      // ── Follow ──
      await User.findByIdAndUpdate(targetId,  { $push: { followers: currentId } });
      await User.findByIdAndUpdate(currentId, { $push: { following: targetId } });
      res.json({ message: "Followed successfully", following: true });
    }
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ── SEARCH USERS ──────────────────────────────
// GET /api/users/search?q=username
exports.searchUsers = async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) return res.json([]);

    // Case-insensitive search on username
    const users = await User.find({
      username: { $regex: query, $options: "i" },
    })
      .select("username profilePicture bio")
      .limit(10);

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ── GET USER'S POSTS ──────────────────────────
// GET /api/users/:id/posts
exports.getUserPosts = async (req, res) => {
  try {
    const posts = await Post.find({ userId: req.params.id })
      .populate("userId", "username profilePicture")
      .populate({ path: "comments", populate: { path: "userId", select: "username profilePicture" } })
      .sort({ createdAt: -1 }); // Newest first

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
