// ============================================
// components/posts/PostCard.js
// ============================================
import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../layout/Avatar";
import CommentSection from "./CommentSection";
import EditPostModal from "./EditPostModal";

// Format relative time (e.g. "2h ago")
function timeAgo(date) {
  const diff = Date.now() - new Date(date);
  const m = Math.floor(diff / 60000);
  if (m < 1)  return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function PostCard({ post, onDelete, onUpdate }) {
  const { user } = useAuth();
  const [likes, setLikes]               = useState(post.likes || []);
  const [showComments, setShowComments] = useState(false);
  const [menuOpen, setMenuOpen]         = useState(false);
  const [editOpen, setEditOpen]         = useState(false);
  const menuRef = useRef(null);

  const isLiked  = likes.includes(user?._id);
  const isOwner  = post.userId?._id === user?._id;

  // Close menu when clicking outside
  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ── Like / Unlike ──
  const handleLike = async () => {
    try {
      const { data } = await axios.put(`/api/posts/${post._id}/like`);
      setLikes(data.likes);
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  // ── Delete Post ──
  const handleDelete = async () => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await axios.delete(`/api/posts/${post._id}`);
      onDelete(post._id);
    } catch (err) {
      alert("Could not delete post");
    }
  };

  return (
    <>
      <div className="card post-card">
        {/* Header: author + timestamp + menu */}
        <div className="post-header">
          <div className="post-author">
            <Link to={`/profile/${post.userId?._id}`}>
              <Avatar user={post.userId} size={42} />
            </Link>
            <div className="post-author-info">
              <Link to={`/profile/${post.userId?._id}`} className="post-author-name">
                {post.userId?.username}
              </Link>
              <span className="post-time">{timeAgo(post.createdAt)}</span>
            </div>
          </div>

          {/* Edit / Delete menu (only for post author) */}
          {isOwner && (
            <div className="post-menu" ref={menuRef}>
              <button className="post-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>⋯</button>
              {menuOpen && (
                <div className="post-menu-dropdown">
                  <button className="post-menu-item" onClick={() => { setEditOpen(true); setMenuOpen(false); }}>
                    ✏️ Edit
                  </button>
                  <button className="post-menu-item danger" onClick={handleDelete}>
                    🗑️ Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Post content */}
        <p className="post-content">{post.content}</p>

        {/* Post image (if any) */}
        {post.image && (
          <img
            src={`http://localhost:5000${post.image}`}
            alt="Post"
            className="post-image"
          />
        )}

        {/* Actions: Like + Comment */}
        <div className="post-actions">
          <button
            className={`action-btn ${isLiked ? "liked" : ""}`}
            onClick={handleLike}
          >
            {isLiked ? "❤️" : "🤍"} {likes.length} {likes.length === 1 ? "Like" : "Likes"}
          </button>
          <button
            className="action-btn"
            onClick={() => setShowComments(!showComments)}
          >
            💬 {post.comments?.length || 0} Comments
          </button>
        </div>

        {/* Comments Section */}
        {showComments && (
          <CommentSection post={post} />
        )}
      </div>

      {/* Edit Modal */}
      {editOpen && (
        <EditPostModal
          post={post}
          onClose={() => setEditOpen(false)}
          onUpdate={onUpdate}
        />
      )}
    </>
  );
}
