// ============================================
// index.js — Main Server Entry Point
// ============================================
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

// Load environment variables from .env file
dotenv.config();

const app = express();

// ── Middleware ───────────────────────────────
app.use(express.json());                        // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true,
}));

// Serve uploaded images as static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ── Routes ───────────────────────────────────
const authRoutes    = require("./routes/auth");
const userRoutes    = require("./routes/users");
const postRoutes    = require("./routes/posts");
const commentRoutes = require("./routes/comments");

app.use("/api/auth",     authRoutes);
app.use("/api/users",    userRoutes);
app.use("/api/posts",    postRoutes);
app.use("/api/comments", commentRoutes);

// Health check
app.get("/api/health", (req, res) => res.json({ status: "OK", message: "Server is running" }));

// ── MongoDB Connection ────────────────────────
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/socialapp")
  .then(() => {
    console.log("✅ MongoDB connected successfully");
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });
