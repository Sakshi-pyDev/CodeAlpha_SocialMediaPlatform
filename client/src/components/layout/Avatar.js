// ============================================
// components/layout/Avatar.js — Reusable Avatar
// ============================================
import React from "react";

export default function Avatar({ user, size = 40 }) {
  const style = { width: size, height: size, fontSize: size * 0.38 };

  if (user?.profilePicture) {
    return (
      <img
        className="avatar"
        src={`http://localhost:5000${user.profilePicture}`}
        alt={user.username}
        style={style}
      />
    );
  }

  // Fallback: first letter of username
  return (
    <div className="avatar-placeholder" style={style}>
      {user?.username?.[0] || "?"}
    </div>
  );
}
