// ============================================
// pages/Search.js — User Search Page
// ============================================
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import Avatar       from "../components/layout/Avatar";
import FollowButton from "../components/profile/FollowButton";

export default function Search() {
  const { user }  = useAuth();
  const [query, setQuery]     = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  // Debounced search — runs 400ms after user stops typing
  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await axios.get(`/api/users/search?q=${encodeURIComponent(query)}`);
        setResults(data);
      } catch {
        console.error("Search failed");
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer); // Cleanup previous timer
  }, [query]);

  return (
    <div className="container search-page">
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", marginBottom: 24 }}>
        Find People
      </h1>

      {/* ── Search Bar ── */}
      <div className="search-bar-wrapper">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by username..."
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              style={{ background: "none", color: "var(--text-muted)", fontSize: "0.9rem" }}
            >✕</button>
          )}
        </div>
      </div>

      {/* ── Results ── */}
      {loading && <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Searching...</p>}

      {!loading && query && results.length === 0 && (
        <div className="card empty-state">
          <div className="empty-state-icon">😕</div>
          <p>No users found for "{query}"</p>
        </div>
      )}

      {results.map((u) => (
        <div key={u._id} className="user-result">
          <Link to={`/profile/${u._id}`}>
            <Avatar user={u} size={50} />
          </Link>
          <div style={{ flex: 1 }}>
            <Link to={`/profile/${u._id}`} style={{ fontWeight: 700, fontSize: "0.97rem" }}>
              @{u.username}
            </Link>
            {u.bio && (
              <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: 2 }}>{u.bio}</p>
            )}
          </div>
          <FollowButton targetUser={u} />
        </div>
      ))}

      {!query && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-muted)" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>👥</div>
          <p>Type a username to search for people to follow</p>
        </div>
      )}
    </div>
  );
}
