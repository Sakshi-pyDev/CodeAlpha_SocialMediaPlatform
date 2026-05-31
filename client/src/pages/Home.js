// ============================================
// pages/Home.js — Feed Page
// ============================================
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PostCard    from "../components/posts/PostCard";
import CreatePost  from "../components/posts/CreatePost";
import Spinner     from "../components/layout/Spinner";
import Avatar      from "../components/layout/Avatar";

export default function Home() {
  const { user } = useAuth();
  const [posts, setPosts]     = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all posts
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const { data } = await axios.get("/api/posts");
        setPosts(data);
      } catch (err) {
        console.error("Could not load posts:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  // Add new post to top of feed
  const handlePostCreated = (newPost) => {
    setPosts([newPost, ...posts]);
  };

  // Remove deleted post from feed
  const handlePostDeleted = (postId) => {
    setPosts(posts.filter((p) => p._id !== postId));
  };

  // Update edited post in feed
  const handlePostUpdated = (updatedPost) => {
    setPosts(posts.map((p) => (p._id === updatedPost._id ? updatedPost : p)));
  };

  return (
    <div className="container-wide">
      <div className="feed-layout">
        {/* ── Main Feed ── */}
        <div className="feed-main">
          <CreatePost onPostCreated={handlePostCreated} />

          {loading ? (
            <Spinner />
          ) : posts.length === 0 ? (
            <div className="card empty-state">
              <div className="empty-state-icon">🌱</div>
              <p>No posts yet. Be the first to share something!</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onDelete={handlePostDeleted}
                onUpdate={handlePostUpdated}
              />
            ))
          )}
        </div>

        {/* ── Sidebar ── */}
        <aside className="feed-sidebar">
          <div className="card sidebar-card">
            {/* Logged-in user info */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <Link to={`/profile/${user?._id}`}>
                <Avatar user={user} size={52} />
              </Link>
              <div>
                <Link to={`/profile/${user?._id}`} style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                  {user?.username}
                </Link>
                <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{user?.email}</p>
              </div>
            </div>

            {/* Stats */}
            <div style={{ display: "flex", justifyContent: "space-around", paddingTop: 16, borderTop: "1px solid var(--border)" }}>
              <div className="stat">
                <div className="stat-num">{user?.followers?.length || 0}</div>
                <div className="stat-label">Followers</div>
              </div>
              <div className="stat">
                <div className="stat-num">{user?.following?.length || 0}</div>
                <div className="stat-label">Following</div>
              </div>
            </div>

            <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
              <Link to="/search" className="btn btn-outline btn-full btn-sm">
                🔍 Find People
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
