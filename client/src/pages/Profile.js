// ============================================
// pages/Profile.js — User Profile Page
// ============================================
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import Avatar       from "../components/layout/Avatar";
import FollowButton from "../components/profile/FollowButton";
import PostCard     from "../components/posts/PostCard";
import Spinner      from "../components/layout/Spinner";

export default function Profile() {
  const { id }          = useParams();
  const { user, updateUser } = useAuth();
  const [profile, setProfile]   = useState(null);
  const [posts, setPosts]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [bio, setBio]           = useState("");
  const [picFile, setPicFile]   = useState(null);
  const [saving, setSaving]     = useState(false);

  const isOwn = user?._id === id;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [profileRes, postsRes] = await Promise.all([
          axios.get(`/api/users/${id}`),
          axios.get(`/api/users/${id}/posts`),
        ]);
        setProfile(profileRes.data);
        setBio(profileRes.data.bio || "");
        setPosts(postsRes.data);
      } catch (err) {
        console.error("Could not load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // Update follower count when following/unfollowing
  const handleFollowChange = (nowFollowing) => {
    setProfile((prev) => ({
      ...prev,
      followers: nowFollowing
        ? [...prev.followers, { _id: user._id }]
        : prev.followers.filter((f) => (typeof f === "object" ? f._id : f) !== user._id),
    }));
  };

  // Save profile edits
  const handleSave = async () => {
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("bio", bio);
      if (picFile) formData.append("profilePicture", picFile);

      const { data } = await axios.put(`/api/users/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setProfile(data.user);
      updateUser(data.user);  // Update global auth state too
      setEditMode(false);
      setPicFile(null);
    } catch (err) {
      alert("Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  const handlePostDeleted = (postId) => setPosts(posts.filter((p) => p._id !== postId));
  const handlePostUpdated = (updated) => setPosts(posts.map((p) => p._id === updated._id ? updated : p));

  if (loading) return <Spinner />;
  if (!profile) return <div className="container" style={{ padding: "40px 0", textAlign: "center" }}>User not found</div>;

  return (
    <div className="container" style={{ padding: "32px 16px" }}>
      {/* ── Profile Header ── */}
      <div className="card profile-header">
        {/* Avatar */}
        <div style={{ position: "relative" }}>
          <Avatar user={profile} size={90} />
          {isOwn && editMode && (
            <label style={{ position: "absolute", bottom: 0, right: 0, background: "var(--accent)", color: "white", borderRadius: "50%", width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "0.85rem" }}>
              📷
              <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => setPicFile(e.target.files[0])} />
            </label>
          )}
        </div>

        {/* Info */}
        <div style={{ flex: 1 }}>
          <h1 className="profile-name">@{profile.username}</h1>

          {editMode ? (
            <textarea
              className="form-textarea"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={200}
              rows={2}
              style={{ marginBottom: 12 }}
              placeholder="Tell people about yourself..."
            />
          ) : (
            <p className="profile-bio">{profile.bio || "No bio yet."}</p>
          )}

          {/* Stats */}
          <div className="profile-stats">
            <div className="stat">
              <div className="stat-num">{posts.length}</div>
              <div className="stat-label">Posts</div>
            </div>
            <div className="stat">
              <div className="stat-num">{profile.followers?.length || 0}</div>
              <div className="stat-label">Followers</div>
            </div>
            <div className="stat">
              <div className="stat-num">{profile.following?.length || 0}</div>
              <div className="stat-label">Following</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
            {isOwn ? (
              editMode ? (
                <>
                  <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                    {saving ? "Saving..." : "Save Profile"}
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={() => setEditMode(false)}>
                    Cancel
                  </button>
                </>
              ) : (
                <button className="btn btn-outline btn-sm" onClick={() => setEditMode(true)}>
                  ✏️ Edit Profile
                </button>
              )
            ) : (
              <FollowButton targetUser={profile} onFollowChange={handleFollowChange} />
            )}
          </div>
        </div>
      </div>

      {/* ── User's Posts ── */}
      <h2 style={{ margin: "24px 0 16px", fontWeight: 700, fontSize: "1.05rem", color: "var(--text-secondary)" }}>
        POSTS
      </h2>

      {posts.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">📝</div>
          <p>{isOwn ? "You haven't posted anything yet." : `${profile.username} hasn't posted yet.`}</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onDelete={handlePostDeleted}
              onUpdate={handlePostUpdated}
            />
          ))}
        </div>
      )}
    </div>
  );
}
