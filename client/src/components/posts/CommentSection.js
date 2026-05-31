// ============================================
// components/posts/CommentSection.js
// ============================================
import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../layout/Avatar";

export default function CommentSection({ post }) {
  const { user } = useAuth();
  const [comments, setComments] = useState(post.comments || []);
  const [text, setText]         = useState("");
  const [loading, setLoading]   = useState(false);

  // ── Submit Comment ──
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      const { data } = await axios.post(`/api/comments/${post._id}`, { text });
      setComments([...comments, data.comment]);
      setText("");
    } catch (err) {
      alert("Could not add comment");
    } finally {
      setLoading(false);
    }
  };

  // ── Delete Comment ──
  const handleDelete = async (commentId) => {
    try {
      await axios.delete(`/api/comments/${commentId}`);
      setComments(comments.filter((c) => c._id !== commentId));
    } catch {
      alert("Could not delete comment");
    }
  };

  return (
    <div className="comments-section">
      {/* Comment list */}
      {comments.length === 0 && (
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "10px" }}>
          No comments yet. Be the first!
        </p>
      )}
      {comments.map((comment) => (
        <div key={comment._id} className="comment">
          <Link to={`/profile/${comment.userId?._id}`}>
            <Avatar user={comment.userId} size={32} />
          </Link>
          <div className="comment-body">
            <Link to={`/profile/${comment.userId?._id}`} className="comment-author">
              {comment.userId?.username}
            </Link>
            <p className="comment-text">{comment.text}</p>
          </div>
          {/* Delete button (only for comment author) */}
          {comment.userId?._id === user?._id && (
            <button
              onClick={() => handleDelete(comment._id)}
              style={{ background: "none", color: "var(--text-muted)", fontSize: "0.8rem", padding: "0 4px" }}
            >
              ✕
            </button>
          )}
        </div>
      ))}

      {/* Comment input form */}
      <form onSubmit={handleSubmit} className="comment-form">
        <Avatar user={user} size={32} />
        <input
          type="text"
          className="comment-input"
          placeholder="Write a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={loading}
        />
        <button type="submit" className="btn btn-primary btn-sm" disabled={loading || !text.trim()}>
          Post
        </button>
      </form>
    </div>
  );
}
