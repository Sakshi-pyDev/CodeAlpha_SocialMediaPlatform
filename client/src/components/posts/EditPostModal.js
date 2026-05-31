// ============================================
// components/posts/EditPostModal.js
// ============================================
import React, { useState } from "react";
import axios from "axios";

export default function EditPostModal({ post, onClose, onUpdate }) {
  const [content, setContent] = useState(post.content);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) { setError("Content cannot be empty"); return; }
    setLoading(true);
    try {
      const { data } = await axios.put(`/api/posts/${post._id}`, { content });
      onUpdate(data.post);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2 className="modal-title">Edit Post</h2>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <textarea
            className="form-textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={5}
            maxLength={1000}
          />
          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
