// ============================================
// components/layout/Navbar.js
// ============================================
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Avatar from "./Avatar";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path ? "nav-link active" : "nav-link";

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/" className="navbar-brand">Pulse</Link>

        {/* Navigation Links */}
        <div className="navbar-links">
          {user ? (
            <>
              <Link to="/" className={isActive("/")}>Home</Link>
              <Link to="/search" className={isActive("/search")}>Search</Link>
              <Link to={`/profile/${user._id}`} className="nav-link" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Avatar user={user} size={26} />
                <span>{user.username}</span>
              </Link>
              <button onClick={handleLogout} className="nav-btn outline">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login"    className={isActive("/login")}>Login</Link>
              <Link to="/register" className="nav-btn">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
