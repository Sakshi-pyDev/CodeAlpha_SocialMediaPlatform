// ============================================
// components/posts/CreatePost.js
// ============================================
import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../layout/Avatar";

export default function CreatePost({ onPostCreated }) {
  const { user } = useAuth();
  const [content, setContent]   = useState("");
  const [image, setImage]       = useState(null);
  const [preview, setPreview]   = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file)); // Show preview
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) { setError("Write something first!"); return; }

    setLoading(true);
    setError("");

    try {
      // Use FormData to send text + optional image file
      const formData = new FormData();
      formData.append("content", content);
      if (image) formData.append("image", image);

      const { data } = await axios.post("/api/posts", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      onPostCreated(data.post);   // Add to feed immediately
      setContent("");
      setImage(null);
      setPreview(null);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card create-post">
      <div className="create-post-header">
        <Avatar user={user} size={40} />
        <span style={{ fontWeight: 600, fontSize: "0.95rem" }}>What's on your mind?</span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <textarea
          placeholder={`Share something, ${user?.username}...`}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={1000}
          rows={3}
        />

        {/* Image preview */}
        {preview && (
          <div style={{ position: "relative", marginTop: 10 }}>
            <img src={preview} alt="Preview" style={{ width: "100%", borderRadius: 8, maxHeight: 240, objectFit: "cover" }} />
            <button
              type="button"
              onClick={() => { setImage(null); setPreview(null); }}
              style={{ position: "absolute", top: 8, right: 8, background: "rgba(0,0,0,0.5)", color: "white", border: "none", borderRadius: "50%", width: 28, height: 28, cursor: "pointer" }}
            >✕</button>
          </div>
        )}

        <div className="create-post-footer">
          {/* Image upload button */}
          <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            <span>🖼️</span>
            <span>Add Photo</span>
            <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: "none" }} />
          </label>

          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={loading || !content.trim()}
          >
            {loading ? "Posting..." : "Post"}
          </button>
        </div>
      </form>
    </div>
  );
}
