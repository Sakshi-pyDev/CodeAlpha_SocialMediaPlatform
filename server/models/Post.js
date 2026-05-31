// ============================================
// models/Post.js — Post Schema
// ============================================
const mongoose = require("mongoose");

const PostSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: [true, "Post content is required"],
      maxlength: [1000, "Post cannot exceed 1000 characters"],
    },
    image: {
      type: String,
      default: "", // URL or filename of attached image
    },
    // Array of User IDs who liked this post
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    // Array of Comment IDs on this post
    comments: [{ type: mongoose.Schema.Types.ObjectId, ref: "Comment" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Post", PostSchema);
