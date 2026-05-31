// ============================================
// components/profile/FollowButton.js
// ============================================
import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

export default function FollowButton({ targetUser, onFollowChange }) {
  const { user } = useAuth();
  const isFollowing = targetUser?.followers?.some(
    (f) => (typeof f === "object" ? f._id : f) === user?._id
  );
  const [following, setFollowing] = useState(isFollowing);
  const [loading, setLoading]     = useState(false);

  // Don't show button on your own profile
  if (!user || user._id === targetUser?._id) return null;

  const handleFollow = async () => {
    setLoading(true);
    try {
      const { data } = await axios.put(`/api/users/${targetUser._id}/follow`);
      setFollowing(data.following);
      if (onFollowChange) onFollowChange(data.following);
    } catch (err) {
      alert("Could not follow/unfollow");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className={`btn ${following ? "btn-outline" : "btn-primary"}`}
      onClick={handleFollow}
      disabled={loading}
    >
      {loading ? "..." : following ? "Unfollow" : "Follow"}
    </button>
  );
}
